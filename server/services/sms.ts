import { storage } from "../storage";

interface SmsSettings {
  apiUrl: string;
  apiKey: string;
  senderId: string;
  templateId: string;
  enabled: boolean;
}

async function getSmsSettings(): Promise<SmsSettings> {
  const settings = await storage.getSystemSettings("sms");
  
  return {
    apiUrl: settings.find(s => s.settingKey === "api_url")?.settingValue || "https://smsapi.pingsms.in/v5/send",
    apiKey: settings.find(s => s.settingKey === "api_key")?.settingValue || "",
    senderId: settings.find(s => s.settingKey === "sender_id")?.settingValue || "",
    templateId: settings.find(s => s.settingKey === "template_id")?.settingValue || "",
    enabled: settings.find(s => s.settingKey === "enabled")?.settingValue === "true",
  };
}

export async function sendSmsMessage(phoneNumber: string, message: string): Promise<boolean> {
  try {
    const settings = await getSmsSettings();
    
    if (!settings.enabled) {
      console.log("[SMS] SMS is disabled in settings");
      return false;
    }
    
    if (!settings.apiKey || !settings.senderId) {
      console.log("[SMS] SMS API key or sender ID not configured");
      return false;
    }
    
    const formattedPhone = phoneNumber.startsWith("91") ? phoneNumber : `91${phoneNumber}`;
    
    console.log(`[SMS] Sending message to ${formattedPhone} via ${settings.apiUrl}`);
    
    const response = await fetch(settings.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        apikey: settings.apiKey,
        senderid: settings.senderId,
        number: formattedPhone,
        message: message,
      }),
    });
    
    const result = await response.json();
    
    if (result.status === "success" || result.success) {
      console.log(`[SMS] Message sent successfully to ${formattedPhone}`);
      return true;
    } else {
      console.log(`[SMS] API returned non-success status for ${formattedPhone}:`, JSON.stringify(result));
      return false;
    }
  } catch (error) {
    console.error("[SMS] Error sending message:", error);
    return false;
  }
}

export async function sendOtpViaSms(phoneNumber: string, otp: string, expiryMinutes: number = 10): Promise<boolean> {
  const message = `Your Kyro 360 verification code is: ${otp}. This code expires in ${expiryMinutes} minutes. Do not share this code with anyone.`;
  return sendSmsMessage(phoneNumber, message);
}

export async function sendAlertViaSms(phoneNumber: string, alertMessage: string): Promise<boolean> {
  return sendSmsMessage(phoneNumber, alertMessage);
}
