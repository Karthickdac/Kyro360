import { storage } from "../storage";
import { sendWhatsAppMessage } from "./whatsapp";
import { sendSmsMessage } from "./sms";
import type { BroadcastCampaign, BroadcastRecipient } from "@shared/schema";

interface RecipientInfo {
  userId?: string;
  phoneNumber: string;
  name: string;
  type: "partner" | "customer" | "custom";
}

export async function getRecipientsForCampaign(campaign: BroadcastCampaign): Promise<RecipientInfo[]> {
  const recipients: RecipientInfo[] = [];
  const filter = campaign.audienceFilter as any || {};

  switch (campaign.audienceType) {
    case "all_partners": {
      // Fetch all partners by setting a high limit to avoid pagination issues
      const result = await storage.getProvidersWithUsers({ limit: 10000 });
      for (const provider of result.data) {
        if (provider.user?.phoneNumber) {
          if (filter.districts?.length && !filter.districts.includes(provider.shopDistrict)) continue;
          if (filter.cities?.length && !filter.cities.includes(provider.shopCity)) continue;
          if (filter.subscriptionStatus === "active" && !provider.subscriptionActive) continue;
          if (filter.subscriptionStatus === "inactive" && provider.subscriptionActive) continue;
          
          recipients.push({
            userId: provider.userId,
            phoneNumber: provider.user.phoneNumber,
            name: provider.ownerName || provider.shopName || provider.user.fullName || "Partner",
            type: "partner",
          });
        }
      }
      break;
    }

    case "all_customers": {
      const customers = await storage.getUsersByRole("customer");
      for (const customer of customers) {
        if (customer.phoneNumber) {
          if (filter.districts?.length && !filter.districts.includes(customer.district)) continue;
          if (filter.cities?.length && !filter.cities.includes(customer.city)) continue;
          
          recipients.push({
            userId: customer.id,
            phoneNumber: customer.phoneNumber,
            name: customer.fullName || customer.firstName || "Customer",
            type: "customer",
          });
        }
      }
      break;
    }

    case "specific_users": {
      const userIds = filter.userIds || [];
      for (const userId of userIds) {
        const user = await storage.getUser(userId);
        if (user?.phoneNumber) {
          const provider = await storage.getProviderByUserId(userId);
          recipients.push({
            userId: user.id,
            phoneNumber: user.phoneNumber,
            name: user.fullName || user.firstName || "User",
            type: provider ? "partner" : "customer",
          });
        }
      }
      break;
    }

    case "custom_numbers": {
      const phoneNumbers = filter.phoneNumbers || [];
      for (const phoneNumber of phoneNumbers) {
        recipients.push({
          phoneNumber: phoneNumber,
          name: "Recipient",
          type: "custom",
        });
      }
      break;
    }
  }

  return recipients;
}

export async function executeBroadcastCampaign(campaignId: number): Promise<{
  success: boolean;
  totalSent: number;
  totalFailed: number;
  message: string;
}> {
  const campaign = await storage.getBroadcastCampaign(campaignId);
  if (!campaign) {
    return { success: false, totalSent: 0, totalFailed: 0, message: "Campaign not found" };
  }

  if (campaign.status !== "draft" && campaign.status !== "scheduled") {
    return { success: false, totalSent: 0, totalFailed: 0, message: `Campaign is already ${campaign.status}` };
  }

  await storage.updateBroadcastCampaign(campaignId, {
    status: "sending",
    startedAt: new Date(),
  });

  const recipients = await getRecipientsForCampaign(campaign);
  
  await storage.updateBroadcastCampaign(campaignId, {
    totalRecipients: recipients.length,
  });

  for (const recipient of recipients) {
    await storage.createBroadcastRecipient({
      campaignId,
      userId: recipient.userId,
      phoneNumber: recipient.phoneNumber,
      recipientName: recipient.name,
      recipientType: recipient.type,
      whatsappStatus: "pending",
      smsStatus: "pending",
    });
  }

  let sentCount = 0;
  let failedCount = 0;

  const allRecipients = await storage.getBroadcastRecipientsByCampaign(campaignId);

  for (const recipientRecord of allRecipients) {
    const personalizedMessage = campaign.message
      .replace(/\{name\}/g, recipientRecord.recipientName || "")
      .replace(/\{phone\}/g, recipientRecord.phoneNumber || "");

    let whatsappSuccess = false;
    let smsSuccess = false;
    let errorMessage = "";

    if (campaign.channel === "whatsapp" || campaign.channel === "both") {
      try {
        whatsappSuccess = await sendWhatsAppMessage(recipientRecord.phoneNumber, personalizedMessage);
      } catch (err: any) {
        errorMessage += `WhatsApp: ${err.message}; `;
      }
    }

    if (campaign.channel === "sms" || campaign.channel === "both") {
      try {
        smsSuccess = await sendSmsMessage(recipientRecord.phoneNumber, personalizedMessage);
      } catch (err: any) {
        errorMessage += `SMS: ${err.message}; `;
      }
    }

    const isDelivered = whatsappSuccess || smsSuccess;
    if (isDelivered) {
      sentCount++;
    } else {
      failedCount++;
    }

    await storage.updateBroadcastRecipient(recipientRecord.id, {
      whatsappStatus: campaign.channel === "whatsapp" || campaign.channel === "both" 
        ? (whatsappSuccess ? "sent" : "failed") 
        : "pending",
      smsStatus: campaign.channel === "sms" || campaign.channel === "both"
        ? (smsSuccess ? "sent" : "failed")
        : "pending",
      whatsappSentAt: whatsappSuccess ? new Date() : undefined,
      smsSentAt: smsSuccess ? new Date() : undefined,
      errorMessage: errorMessage || undefined,
    });

    await storage.updateBroadcastCampaign(campaignId, {
      sentCount,
      failedCount,
      deliveredCount: sentCount,
    });
  }

  await storage.updateBroadcastCampaign(campaignId, {
    status: "completed",
    completedAt: new Date(),
    sentCount,
    deliveredCount: sentCount,
    failedCount,
  });

  console.log(`[Broadcast] Campaign ${campaignId} completed: ${sentCount} sent, ${failedCount} failed`);

  return {
    success: true,
    totalSent: sentCount,
    totalFailed: failedCount,
    message: `Campaign completed: ${sentCount} messages sent, ${failedCount} failed`,
  };
}

export async function previewBroadcastAudience(
  audienceType: string,
  audienceFilter?: any
): Promise<{ count: number; sample: RecipientInfo[] }> {
  const mockCampaign = {
    audienceType,
    audienceFilter,
  } as BroadcastCampaign;

  const recipients = await getRecipientsForCampaign(mockCampaign);

  return {
    count: recipients.length,
    sample: recipients.slice(0, 10),
  };
}
