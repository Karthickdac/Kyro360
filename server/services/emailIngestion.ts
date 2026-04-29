import Imap from "imap";
import { simpleParser, ParsedMail } from "mailparser";
import cron from "node-cron";
import { storage } from "../storage";
import type { InsertNvrIssue, InsertNotification } from "@shared/schema";

interface EmailConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  tls: boolean;
}

interface ParsedIssue {
  serialNumber: string | null;
  nvrName: string | null;
  incidentType: string;
  severity: "low" | "medium" | "high";
  occurredAt: Date | null;
  summary: string;
  description: string;
}

const SEVERITY_KEYWORDS = {
  high: ["critical", "failure", "offline", "disconnected", "error", "alert", "emergency", "down"],
  medium: ["warning", "issue", "problem", "timeout", "slow", "delayed"],
  low: ["info", "notice", "reminder", "update", "maintenance"],
};

const INCIDENT_TYPES: Record<string, string[]> = {
  "offline": ["offline", "disconnected", "unreachable", "no response", "connection lost"],
  "recording_failure": ["recording failed", "storage full", "disk error", "write error", "recording stopped"],
  "video_loss": ["video loss", "camera down", "no video", "signal lost", "black screen"],
  "motion_alert": ["motion detected", "motion alert", "intrusion", "movement"],
  "hardware_error": ["hardware", "hdd failure", "fan error", "overheating", "power issue"],
  "network_issue": ["network", "bandwidth", "latency", "packet loss", "connectivity"],
  "general": [],
};

function extractSerialNumber(text: string): string | null {
  const patterns = [
    /nvr\s*s\/n[:\s]+([A-Z0-9]{8,30})/i,      // NVR S/N: format
    /dvr\s*s\/n[:\s]+([A-Z0-9]{8,30})/i,      // DVR S/N: format
    /s\/n[:\s]+([A-Z0-9]{8,30})/i,            // S/N: format
    /serial\s*(?:number|no|#)?[:\s]+([A-Z0-9]{8,30})/i,  // Serial Number: format
    /device\s*(?:serial|id)[:\s#-]+([A-Z0-9]{8,30})/i,
    /\b([0-9]{10,}[A-Z0-9]{5,20})\b/,         // Long numeric prefix patterns like HikVision
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const serial = match[1].toUpperCase().trim();
      console.log(`[Email Parse] Extracted serial number: "${serial}" using pattern: ${pattern}`);
      return serial;
    }
  }
  console.log(`[Email Parse] No serial number found in text`);
  return null;
}

function extractNvrName(text: string): string | null {
  const patterns = [
    /nvr\s*name[:\s]+([^\n,;]+)/i,
    /device\s*name[:\s]+([^\n,;]+)/i,
    /recorder\s*name[:\s]+([^\n,;]+)/i,
    /unit\s*name[:\s]+([^\n,;]+)/i,
    /dvr\s*name[:\s]+([^\n,;]+)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const name = match[1].trim();
      if (name.length >= 3 && name.length <= 100) {
        console.log(`[Email Parse] Extracted NVR name: "${name}" using pattern: ${pattern}`);
        return name;
      }
    }
  }
  console.log(`[Email Parse] No NVR name found in text`);
  return null;
}

function determineSeverity(text: string): "low" | "medium" | "high" {
  const lowerText = text.toLowerCase();
  
  for (const keyword of SEVERITY_KEYWORDS.high) {
    if (lowerText.includes(keyword)) return "high";
  }
  for (const keyword of SEVERITY_KEYWORDS.medium) {
    if (lowerText.includes(keyword)) return "medium";
  }
  return "low";
}

function determineIncidentType(text: string): string {
  const lowerText = text.toLowerCase();
  
  for (const [type, keywords] of Object.entries(INCIDENT_TYPES)) {
    if (type === "general") continue;
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) return type;
    }
  }
  return "general";
}

function extractTimestamp(text: string): Date | null {
  const patterns = [
    /(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2})/,
    /(\d{2}\/\d{2}\/\d{4}\s\d{2}:\d{2}:\d{2})/,
    /(\d{1,2}\s\w+\s\d{4}\s\d{2}:\d{2})/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const date = new Date(match[1]);
      if (!isNaN(date.getTime())) return date;
    }
  }
  return null;
}

function parseEmailContent(subject: string, body: string): ParsedIssue {
  const fullText = `${subject} ${body}`;
  
  return {
    serialNumber: extractSerialNumber(fullText),
    nvrName: extractNvrName(fullText),
    incidentType: determineIncidentType(fullText),
    severity: determineSeverity(fullText),
    occurredAt: extractTimestamp(body) || extractTimestamp(subject),
    summary: subject.slice(0, 200),
    description: body.slice(0, 2000),
  };
}

async function createNotificationsForIssue(issue: { nvrId: number | null; providerId: number | null; customerId: string | null; id: number; summary: string; severity: string; nvrName?: string }) {
  // DB writes are awaited (fast, local). External sends (WhatsApp/Push) are fire-and-forget
  // so a slow third-party gateway can never stall email ingestion.
  const dbWrites: Promise<unknown>[] = [];
  const externalSends: Array<() => Promise<unknown>> = [];
  const severityLabel = issue.severity === "high" ? "Critical" : issue.severity === "medium" ? "Warning" : "Info";

  const { sendNvrIssueAlert } = await import("./whatsapp");
  const { sendNvrIssuePushNotification } = await import("./pushNotification");

  if (issue.customerId) {
    const notification: InsertNotification = {
      userId: issue.customerId,
      type: "nvr_issue",
      entityType: "nvr_issue",
      entityId: issue.id,
      title: `${severityLabel}: NVR Issue Detected`,
      message: issue.summary,
    };
    dbWrites.push(storage.createNotification(notification));

    const customer = await storage.getUser(issue.customerId);
    if (customer?.phoneNumber) {
      const phone = customer.phoneNumber;
      externalSends.push(() =>
        sendNvrIssueAlert(phone, {
          nvrName: issue.nvrName || "Unknown NVR",
          issueType: "nvr_issue",
          severity: issue.severity,
          summary: issue.summary,
        }).catch(err => console.error("[WhatsApp] Customer alert failed:", err?.message || err))
      );
    }

    const customerId = issue.customerId;
    externalSends.push(() =>
      sendNvrIssuePushNotification(customerId, {
        nvrName: issue.nvrName || "Unknown NVR",
        summary: issue.summary,
        severity: issue.severity,
      }, "customer").catch(err => console.error("[Push] Customer alert failed:", err?.message || err))
    );
  }

  if (issue.providerId) {
    const provider = await storage.getProvider(issue.providerId);
    if (provider?.userId) {
      const notification: InsertNotification = {
        userId: provider.userId,
        type: "nvr_issue",
        entityType: "nvr_issue",
        entityId: issue.id,
        title: `${severityLabel}: Customer NVR Issue`,
        message: issue.summary,
      };
      dbWrites.push(storage.createNotification(notification));

      const providerUser = await storage.getUser(provider.userId);
      if (providerUser?.phoneNumber) {
        const phone = providerUser.phoneNumber;
        externalSends.push(() =>
          sendNvrIssueAlert(phone, {
            nvrName: issue.nvrName || "Unknown NVR",
            issueType: "nvr_issue",
            severity: issue.severity,
            summary: issue.summary,
          }).catch(err => console.error("[WhatsApp] Provider alert failed:", err?.message || err))
        );
      }

      const providerUserId = provider.userId;
      externalSends.push(() =>
        sendNvrIssuePushNotification(providerUserId, {
          nvrName: issue.nvrName || "Unknown NVR",
          summary: issue.summary,
          severity: issue.severity,
        }, "provider").catch(err => console.error("[Push] Provider alert failed:", err?.message || err))
      );
    }
  }

  // Wait for DB writes to complete
  await Promise.all(dbWrites);

  // Fire external sends in the background — do not await
  for (const send of externalSends) {
    setImmediate(() => {
      send().catch(() => {});
    });
  }
}

async function processEmail(mail: ParsedMail): Promise<void> {
  const messageId = mail.messageId || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  
  const existing = await storage.getNvrIssueByExternalId(messageId);
  if (existing) {
    console.log(`[Email Ingestion] Skipping duplicate email: ${messageId}`);
    return;
  }

  const subject = mail.subject || "No Subject";
  const htmlContent = typeof mail.html === "string" ? mail.html.replace(/<[^>]*>/g, " ") : "";
  const rawBody = mail.text || htmlContent;
  // Remove auto-generated email notice
  const body = rawBody.replace(/This is an automatically generated e-mail from your NVR\.?\s*/gi, "").trim();
  const senderEmail = mail.from?.value?.[0]?.address || null;

  const parsed = parseEmailContent(subject, body);
  
  let nvrId: number | null = null;
  let providerId: number | null = null;
  let customerId: string | null = null;

  console.log(`[Email Ingestion] Attempting to match NVR with serial="${parsed.serialNumber}", name="${parsed.nvrName}"`);
  const nvr = await storage.findNvrBySerialOrName(parsed.serialNumber, parsed.nvrName);
  if (nvr) {
    nvrId = nvr.id;
    providerId = nvr.providerId;
    customerId = nvr.customerId;
    console.log(`[Email Ingestion] Matched NVR #${nvr.id} (${nvr.serialNumber}) for customer ${customerId}, provider ${providerId}`);
  }

  const issueData: InsertNvrIssue = {
    nvrId,
    providerId,
    customerId,
    externalMessageId: messageId,
    serialNumber: parsed.serialNumber,
    incidentType: parsed.incidentType,
    severity: parsed.severity,
    occurredAt: parsed.occurredAt,
    reportedAt: mail.date || new Date(),
    summary: parsed.summary,
    description: parsed.description,
    rawEmailSubject: subject,
    rawEmailBody: body.slice(0, 5000),
    senderEmail,
    status: nvrId ? "open" : "unmatched",
  };

  let newIssue;
  try {
    newIssue = await storage.createNvrIssue(issueData);
  } catch (err: any) {
    if (err?.code === "23505" || err?.constraint?.includes("unique")) {
      console.log(`[Email Ingestion] Skipping duplicate (race condition): ${messageId}`);
      return;
    }
    throw err;
  }
  console.log(`[Email Ingestion] Created issue #${newIssue.id} for serial: ${parsed.serialNumber || "unknown"}`);

  if (nvrId) {
    await createNotificationsForIssue({
      ...newIssue,
      nvrId,
      providerId,
      customerId,
      nvrName: parsed.nvrName || nvr?.model || "Unknown NVR",
    });
  }
}

export async function fetchAndProcessEmails(config: EmailConfig): Promise<{ processed: number; errors: number }> {
  return new Promise((resolve, reject) => {
    const imap = new Imap({
      user: config.user,
      password: config.password,
      host: config.host,
      port: config.port,
      tls: config.tls,
      tlsOptions: { rejectUnauthorized: false },
    });

    let processed = 0;
    let errors = 0;
    let skipped = 0;

    imap.once("ready", () => {
      imap.openBox("INBOX", false, (err, box) => {
        if (err) {
          console.error("[Email Ingestion] Failed to open inbox:", err);
          imap.end();
          return reject(err);
        }

        // Search for ALL emails from last 7 days instead of just UNSEEN
        const since = new Date();
        since.setDate(since.getDate() - 7);
        
        imap.search([["SINCE", since]], (searchErr, uids) => {
          if (searchErr) {
            console.error("[Email Ingestion] Search failed:", searchErr);
            imap.end();
            return reject(searchErr);
          }

          if (!uids || uids.length === 0) {
            console.log("[Email Ingestion] No emails found in inbox");
            imap.end();
            return resolve({ processed: 0, errors: 0 });
          }

          console.log(`[Email Ingestion] Found ${uids.length} emails in inbox`);

          const fetch = imap.fetch(uids, { bodies: "", markSeen: true });
          const emailPromises: Promise<void>[] = [];

          fetch.on("message", (msg) => {
            msg.on("body", (stream) => {
              let buffer = "";
              stream.on("data", (chunk) => {
                buffer += chunk.toString("utf8");
              });
              stream.on("end", () => {
                const emailPromise = (async () => {
                  try {
                    const parsed = await simpleParser(buffer);
                    const messageId = parsed.messageId || null;
                    
                    // Check if this email has already been processed
                    if (messageId) {
                      const existingIssue = await storage.getNvrIssueByExternalId(messageId);
                      if (existingIssue) {
                        skipped++;
                        return;
                      }
                    }
                    
                    await processEmail(parsed);
                    processed++;
                  } catch (e) {
                    console.error("[Email Ingestion] Failed to process email:", e);
                    errors++;
                  }
                })();
                emailPromises.push(emailPromise);
              });
            });
          });

          fetch.once("error", (fetchErr) => {
            console.error("[Email Ingestion] Fetch error:", fetchErr);
            errors++;
          });

          fetch.once("end", async () => {
            // Wait for all email processing to complete
            await Promise.all(emailPromises);
            console.log(`[Email Ingestion] Completed: ${processed} processed, ${skipped} skipped (already in DB), ${errors} errors`);
            imap.end();
          });
        });
      });
    });

    imap.once("error", (err: Error) => {
      console.error("[Email Ingestion] IMAP error:", err);
      reject(err);
    });

    imap.once("end", () => {
      resolve({ processed, errors });
    });

    imap.connect();
  });
}

export async function getEmailConfig(): Promise<EmailConfig | null> {
  // First try environment variables (for backward compatibility)
  let host = process.env.IMAP_HOST;
  let user = process.env.IMAP_USER;
  let password = process.env.IMAP_PASSWORD;
  let port = process.env.IMAP_PORT || "993";
  let tls = process.env.IMAP_TLS !== "false";

  // If not in env vars, try database system settings
  if (!host || !user || !password) {
    try {
      const imapSettings = await storage.getSystemSettings("imap");
      const settingsMap = new Map(imapSettings.map(s => [s.settingKey, s.settingValue]));
      
      host = settingsMap.get("host") || host;
      user = settingsMap.get("user") || user;
      password = settingsMap.get("password") || password;
      port = settingsMap.get("port") || port;
      const tlsSetting = settingsMap.get("tls");
      tls = tlsSetting !== "false";
    } catch (error) {
      console.error("[Email Ingestion] Failed to fetch IMAP settings from database:", error);
    }
  }

  if (!host || !user || !password) {
    return null;
  }

  return {
    host,
    port: parseInt(port, 10),
    user,
    password,
    tls,
  };
}

export async function runEmailIngestion(): Promise<{ processed: number; errors: number } | null> {
  const config = await getEmailConfig();
  if (!config) {
    console.log("[Email Ingestion] IMAP not configured, skipping...");
    return null;
  }

  try {
    const result = await fetchAndProcessEmails(config);
    return result;
  } catch (error) {
    console.error("[Email Ingestion] Failed:", error);
    return null;
  }
}

let schedulerTask: ReturnType<typeof cron.schedule> | null = null;

export async function startEmailIngestionScheduler(): Promise<void> {
  if (schedulerTask) {
    console.log("[Email Ingestion] Scheduler already running");
    return;
  }

  const config = await getEmailConfig();
  if (!config) {
    console.log("[Email Ingestion] IMAP not configured, scheduler not started");
    return;
  }

  schedulerTask = cron.schedule("*/15 * * * *", async () => {
    console.log(`[Email Ingestion] Auto-sync triggered at ${new Date().toISOString()}`);
    await runEmailIngestion();
  });

  console.log("[Email Ingestion] Scheduler started - will sync every 15 minutes");
  
  runEmailIngestion().then((result) => {
    if (result) {
      console.log(`[Email Ingestion] Initial sync completed: ${result.processed} processed, ${result.errors} errors`);
    }
  });
}

export function stopEmailIngestionScheduler(): void {
  if (schedulerTask) {
    schedulerTask.stop();
    schedulerTask = null;
    console.log("[Email Ingestion] Scheduler stopped");
  }
}

export async function deleteOldEmails(): Promise<{ deleted: number }> {
  const config = await getEmailConfig();
  if (!config) {
    console.log("[Email Cleanup] IMAP not configured, skipping...");
    return { deleted: 0 };
  }

  return new Promise((resolve, reject) => {
    const imap = new Imap({
      user: config.user,
      password: config.password,
      host: config.host,
      port: config.port,
      tls: config.tls,
      tlsOptions: { rejectUnauthorized: false },
    });

    let deleted = 0;
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    imap.once("ready", () => {
      imap.openBox("INBOX", false, (err) => {
        if (err) {
          console.error("[Email Cleanup] Failed to open inbox:", err);
          imap.end();
          return reject(err);
        }

        imap.search([["SEEN"], ["BEFORE", oneDayAgo]], (searchErr, uids) => {
          if (searchErr) {
            console.error("[Email Cleanup] Search failed:", searchErr);
            imap.end();
            return reject(searchErr);
          }

          if (!uids || uids.length === 0) {
            console.log("[Email Cleanup] No old emails to delete");
            imap.end();
            return resolve({ deleted: 0 });
          }

          console.log(`[Email Cleanup] Found ${uids.length} old emails to delete`);

          imap.addFlags(uids, "\\Deleted", (flagErr) => {
            if (flagErr) {
              console.error("[Email Cleanup] Failed to flag emails:", flagErr);
              imap.end();
              return reject(flagErr);
            }

            imap.expunge((expungeErr) => {
              if (expungeErr) {
                console.error("[Email Cleanup] Failed to expunge emails:", expungeErr);
                imap.end();
                return reject(expungeErr);
              }

              deleted = uids.length;
              console.log(`[Email Cleanup] Deleted ${deleted} old emails`);
              imap.end();
            });
          });
        });
      });
    });

    imap.once("error", (err: Error) => {
      console.error("[Email Cleanup] IMAP error:", err);
      reject(err);
    });

    imap.once("end", () => {
      resolve({ deleted });
    });

    imap.connect();
  });
}

let cleanupSchedulerTask: ReturnType<typeof cron.schedule> | null = null;

export async function startEmailCleanupScheduler(): Promise<void> {
  if (cleanupSchedulerTask) {
    console.log("[Email Cleanup] Scheduler already running");
    return;
  }

  const config = await getEmailConfig();
  if (!config) {
    console.log("[Email Cleanup] IMAP not configured, scheduler not started");
    return;
  }

  cleanupSchedulerTask = cron.schedule("0 0 * * *", async () => {
    console.log(`[Email Cleanup] Daily cleanup triggered at ${new Date().toISOString()}`);
    try {
      const result = await deleteOldEmails();
      console.log(`[Email Cleanup] Completed: ${result.deleted} emails deleted`);
    } catch (error) {
      console.error("[Email Cleanup] Failed:", error);
    }
  });

  console.log("[Email Cleanup] Scheduler started - will clean up emails older than 24 hours daily at midnight");
}

export function stopEmailCleanupScheduler(): void {
  if (cleanupSchedulerTask) {
    cleanupSchedulerTask.stop();
    cleanupSchedulerTask = null;
    console.log("[Email Cleanup] Scheduler stopped");
  }
}
