import axios from "axios";

export class PingSMSService {
  private apiKey: string;
  private senderId: string;
  private templateId: string;
  private baseURL = "https://www.pingsms.in/api";

  constructor() {
    this.apiKey = process.env.PINGSMS_API_KEY || "";
    this.senderId = process.env.PINGSMS_SENDER_ID || "PNGSMS";
    this.templateId = process.env.PINGSMS_TEMPLATE_ID || "";
  }

  generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async sendOTP(mobile: string, otp: string): Promise<{ success: boolean; error?: string }> {
    if (!this.apiKey || !this.templateId) {
      console.warn("PingSMS: API Key or Template ID missing. OTP for " + mobile + " is: " + otp);
      return { success: true }; // Allow development without keys
    }

    try {
      const message = `Your OTP for Kyro 360 is ${otp}. Valid for 10 minutes.`;
      const encodedMessage = encodeURIComponent(message);
      const url = `${this.baseURL}/sendsms?key=${this.apiKey}&sender=${this.senderId}&mobile=${mobile}&language=1&product=1&message=${encodedMessage}&template=${this.templateId}`;

      await axios.get(url, {
        headers: { "X-Authorization": this.apiKey }
      });

      return { success: true };
    } catch (error: any) {
      console.error("PingSMS error:", error.response?.data || error.message);
      return { success: false, error: error.message };
    }
  }
}

export const pingSMS = new PingSMSService();
