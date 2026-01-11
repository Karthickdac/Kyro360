import webpush from "web-push";
import { storage } from "../storage";

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    "mailto:support@kyro360.com",
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  );
}

interface PushPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  url?: string;
  data?: Record<string, unknown>;
}

export function getVapidPublicKey(): string | null {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    return null;
  }
  return VAPID_PUBLIC_KEY;
}

export function isPushConfigured(): boolean {
  return !!(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY);
}

export async function sendPushNotification(
  userId: string,
  payload: PushPayload
): Promise<{ success: number; failed: number }> {
  const subscriptions = await storage.getPushSubscriptions(userId);
  
  let success = 0;
  let failed = 0;

  for (const sub of subscriptions) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth,
          },
        },
        JSON.stringify(payload)
      );
      success++;
    } catch (error: any) {
      console.error(`[Push] Failed to send to ${sub.endpoint}:`, error.message);
      if (error.statusCode === 410 || error.statusCode === 404) {
        await storage.deletePushSubscription(sub.endpoint);
        console.log(`[Push] Removed expired subscription`);
      }
      failed++;
    }
  }

  return { success, failed };
}

export async function sendPushToMultipleUsers(
  userIds: string[],
  payload: PushPayload
): Promise<{ success: number; failed: number }> {
  const subscriptions = await storage.getAllPushSubscriptionsForUsers(userIds);
  
  let success = 0;
  let failed = 0;

  for (const sub of subscriptions) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth,
          },
        },
        JSON.stringify(payload)
      );
      success++;
    } catch (error: any) {
      console.error(`[Push] Failed to send:`, error.message);
      if (error.statusCode === 410 || error.statusCode === 404) {
        await storage.deletePushSubscription(sub.endpoint);
      }
      failed++;
    }
  }

  return { success, failed };
}

export async function sendNvrIssuePushNotification(
  userId: string,
  issue: { nvrName: string; summary: string; severity: string },
  userRole?: string
): Promise<void> {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.log("[Push] VAPID keys not configured, skipping push notification");
    return;
  }

  const severityIcon = issue.severity === "high" ? "/icons/alert-critical.png" : "/icons/alert.png";
  
  // Determine URL based on user role
  const basePath = userRole === "admin" ? "/admin" : userRole === "provider" ? "/provider" : "/customer";
  
  await sendPushNotification(userId, {
    title: `NVR Alert: ${issue.nvrName}`,
    body: issue.summary,
    icon: severityIcon,
    tag: "nvr-issue",
    url: `${basePath}/nvr-issues`,
    data: { type: "nvr_issue" },
  });
}
