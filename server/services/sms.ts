import { storage } from "../storage";

interface SmsSettings {
  apiUrl: string;
  apiKey: string;
  senderId: string;
  templateId: string;
  leadTemplateId: string;
  requestTemplateId: string;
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
    leadTemplateId: settings.find(s => s.settingKey === "lead_template_id")?.settingValue || "",
    requestTemplateId: settings.find(s => s.settingKey === "request_template_id")?.settingValue || "",
    route: settings.find(s => s.settingKey === "route")?.settingValue || "2",
    enabled: settings.find(s => s.settingKey === "enabled")?.settingValue === "true",
  };
}

export async function getSmsTemplateIds() {
  const settings = await getSmsSettings();
  return {
    LEAD: settings.leadTemplateId,
    REQUEST: settings.requestTemplateId,
    OTP: settings.templateId,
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
    console.log(`[SMS] Template ID: ${usedTemplateId}`);
    console.log(`[SMS] Sender ID: ${settings.senderId}`);
    console.log(`[SMS] Message content (${message.length} chars): "${message}"`);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);
    
    const response = await fetch(url, {
      method: "GET",
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    const resultText = await response.text();
    console.log(`[SMS] HTTP Status: ${response.status}, API Response for ${formattedPhone}:`, resultText);
    
    const trimmedResult = resultText.trim();
    const isNumericId = /^\d+$/.test(trimmedResult);
    
    if (response.ok && isNumericId) {
      console.log(`[SMS] Message sent successfully to ${formattedPhone}, Message ID: ${trimmedResult}`);
      return true;
    }
    
    try {
      const result = JSON.parse(resultText);
      if (result.status === "success" || result.status === "OK") {
        console.log(`[SMS] Message sent successfully to ${formattedPhone}`);
        return true;
      }
    } catch {
      if (trimmedResult.toLowerCase().includes("success") || trimmedResult.toLowerCase().includes("submitted")) {
        console.log(`[SMS] Message sent successfully to ${formattedPhone}`);
        return true;
      }
    }
    
    console.error(`[SMS] API returned error for ${formattedPhone}:`, resultText);
    return false;
  } catch (error: any) {
    if (error?.name === "AbortError") {
      console.error("[SMS] Request timed out after 15 seconds");
    } else {
      console.error("[SMS] Error sending message:", error?.message || error);
    }
    return false;
  }
}

export async function sendOtpViaSms(phoneNumber: string, otp: string, expiryMinutes: number = 10): Promise<boolean> {
  const settings = await getSmsSettings();
  const message = `EYE THIRD Your Kyro 360 verification code is: ${otp}. Valid for ${expiryMinutes} minutes.`;
  return sendSmsMessage(phoneNumber, message, settings.templateId);
}

export async function sendAlertViaSms(phoneNumber: string, alertMessage: string): Promise<boolean> {
  return sendSmsMessage(phoneNumber, alertMessage);
}
