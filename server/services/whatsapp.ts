import axios from "axios";
import { storage } from "../storage";

interface WhatsAppConfig {
  apiUrl: string;
  instanceId: string;
  accessToken: string;
  enabled: boolean;
}

async function getWhatsAppConfig(): Promise<WhatsAppConfig> {
  const settings = await storage.getSystemSettings("whatsapp");
  
  const apiUrl = settings.find(s => s.settingKey === "api_url")?.settingValue || "https://wa.mtechlivedemo.com/api/send";
  const instanceId = settings.find(s => s.settingKey === "instance_id")?.settingValue || "";
  const accessToken = settings.find(s => s.settingKey === "access_token")?.settingValue || process.env.WHATSAPP_ACCESS_TOKEN || "";
  const enabled = settings.find(s => s.settingKey === "enabled")?.settingValue === "true";

  return { apiUrl, instanceId, accessToken, enabled };
}

export async function sendWhatsAppMessage(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  try {
    const config = await getWhatsAppConfig();
    
    if (!config.enabled) {
      console.log("[WhatsApp] WhatsApp messaging is disabled in settings");
      return false;
    }

    if (!config.instanceId || !config.accessToken) {
      console.error("[WhatsApp] Missing instanceId or accessToken in settings");
      return false;
    }
    
    let formattedNumber = phoneNumber.replace(/\D/g, "");
    if (formattedNumber.length === 10) {
      formattedNumber = "91" + formattedNumber;
    }

    console.log(`[WhatsApp] Sending message to ${formattedNumber} via ${config.apiUrl}`);

    const response = await axios.get(config.apiUrl, {
      params: {
        number: formattedNumber,
        type: "text",
        message: message,
        instance_id: config.instanceId,
        access_token: config.accessToken,
      },
      timeout: 5000,
    });

    const isSuccess = response.data?.status === "success";
    if (isSuccess) {
      console.log(`[WhatsApp] Message sent successfully to ${formattedNumber}`);
    } else {
      console.error(`[WhatsApp] API returned non-success status for ${formattedNumber}:`, response.data);
    }
    return isSuccess;
  } catch (error: any) {
    const code = error?.code || "UNKNOWN";
    const msg = error?.message || String(error);
    console.error(`[WhatsApp] Failed to send message (${code}): ${msg}`);
    return false;
  }
}

export async function sendOTP(phoneNumber: string, otp: string, expiryMinutes: number = 10): Promise<boolean> {
  const message = `Your Kyro 360 verification code is: ${otp}. This code expires in ${expiryMinutes} minutes. Do not share this code with anyone.`;
  return sendWhatsAppMessage(phoneNumber, message);
}

export async function sendNvrIssueAlert(
  phoneNumber: string,
  issueDetails: {
    nvrName: string;
    issueType: string;
    severity: string;
    summary: string;
  }
): Promise<boolean> {
  const severityEmoji = issueDetails.severity === "high" ? "🚨" : issueDetails.severity === "medium" ? "⚠️" : "ℹ️";
  const message = `${severityEmoji} *NVR Issue Alert*\n\n*NVR:* ${issueDetails.nvrName}\n*Issue:* ${issueDetails.summary}\n*Severity:* ${issueDetails.severity.toUpperCase()}\n\nPlease check your Kyro 360 dashboard for more details.`;
  return sendWhatsAppMessage(phoneNumber, message);
}
