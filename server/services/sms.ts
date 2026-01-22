import { storage } from "../storage";

interface SmsSettings {
  apiUrl: string;
  apiKey: string;
  senderId: string;
  templateId: string;
  route: string;
  enabled: boolean;
}

async function getSmsSettings(): Promise<SmsSettings> {
  const settings = await storage.getSystemSettings("sms");
  
  return {
    apiUrl: settings.find(s => s.settingKey === "api_url")?.settingValue || "https://site.ping4sms.com/api/smsapi",
    apiKey: settings.find(s => s.settingKey === "api_key")?.settingValue || "",
    senderId: settings.find(s => s.settingKey === "sender_id")?.settingValue || "",
    templateId: settings.find(s => s.settingKey === "template_id")?.settingValue || "",
    route: settings.find(s => s.settingKey === "route")?.settingValue || "2",
    enabled: settings.find(s => s.settingKey === "enabled")?.settingValue === "true",
  };
}

export async function sendSmsMessage(phoneNumber: string, message: string, templateId?: string): Promise<boolean> {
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
    
    let formattedPhone = phoneNumber.replace(/\D/g, "");
    if (formattedPhone.length === 10) {
      formattedPhone = `91${formattedPhone}`;
    }
    
    const usedTemplateId = templateId || settings.templateId;
    
    const params = new URLSearchParams({
      key: settings.apiKey,
      route: settings.route,
      sender: settings.senderId,
      number: formattedPhone,
      sms: message,
      templateid: usedTemplateId,
    });
    
    const url = `${settings.apiUrl}?${params.toString()}`;
    
    console.log(`[SMS] Sending message to ${formattedPhone} via Ping4SMS`);
    
    const response = await fetch(url, {
      method: "GET",
      timeout: 15000,
    } as RequestInit);
    
    const resultText = await response.text();
    console.log(`[SMS] API Response for ${formattedPhone}:`, resultText);
    
    let result: any;
    try {
      result = JSON.parse(resultText);
    } catch {
      result = { raw: resultText };
    }
    
    if (response.ok && (result.status === "success" || result.status === "OK" || resultText.includes("success") || resultText.includes("Submitted"))) {
      console.log(`[SMS] Message sent successfully to ${formattedPhone}`);
      return true;
    } else {
      console.log(`[SMS] API returned non-success status for ${formattedPhone}:`, resultText);
      return false;
    }
  } catch (error) {
    console.error("[SMS] Error sending message:", error);
    return false;
  }
}

export async function sendOtpViaSms(phoneNumber: string, otp: string, expiryMinutes: number = 10): Promise<boolean> {
  const settings = await getSmsSettings();
  const message = `Your Kyro 360 verification code is: ${otp}. Valid for ${expiryMinutes} minutes.`;
  return sendSmsMessage(phoneNumber, message, settings.templateId);
}

export async function sendAlertViaSms(phoneNumber: string, alertMessage: string): Promise<boolean> {
  return sendSmsMessage(phoneNumber, alertMessage);
}
