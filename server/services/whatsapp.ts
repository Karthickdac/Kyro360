import axios from "axios";

const WHATSAPP_API_URL = "https://wa.mtechlivedemo.com/api/send";

interface WhatsAppConfig {
  instanceId: string;
  accessToken: string;
}

function getConfig(): WhatsAppConfig {
  const instanceId = process.env.WHATSAPP_INSTANCE_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

  if (!instanceId || !accessToken) {
    throw new Error("WhatsApp API credentials not configured");
  }

  return { instanceId, accessToken };
}

export async function sendWhatsAppMessage(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  try {
    const config = getConfig();
    
    // Format phone number - ensure it has country code
    let formattedNumber = phoneNumber.replace(/\D/g, "");
    if (formattedNumber.length === 10) {
      formattedNumber = "91" + formattedNumber; // Add India country code
    }

    const response = await axios.get(WHATSAPP_API_URL, {
      params: {
        number: formattedNumber,
        type: "text",
        message: message,
        instance_id: config.instanceId,
        access_token: config.accessToken,
      },
      timeout: 10000,
    });

    const isSuccess = response.data?.status === "success";
    if (isSuccess) {
      console.log(`[WhatsApp] Message sent successfully to ${formattedNumber}`);
    } else {
      console.error(`[WhatsApp] API returned non-success status for ${formattedNumber}:`, response.data);
    }
    return isSuccess;
  } catch (error) {
    console.error("[WhatsApp] Failed to send message:", error);
    return false;
  }
}

export async function sendOTP(phoneNumber: string, otp: string): Promise<boolean> {
  const message = `Your Kyro 360 verification code is: ${otp}. This code expires in 10 minutes. Do not share this code with anyone.`;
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
