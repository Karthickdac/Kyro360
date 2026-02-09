import { pgTable, text, serial, integer, boolean, timestamp, numeric, varchar, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
import { users, sessions } from "./models/auth";

export { users, sessions };

export const providers = pgTable("providers", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  ownerName: varchar("owner_name"),
  shopName: text("shop_name"),
  shopAddress: text("shop_address"),
  shopDistrict: varchar("shop_district"),
  shopCity: varchar("shop_city"),
  shopPinCode: varchar("shop_pin_code"),
  shopContact: varchar("shop_contact"),
  gstNumber: varchar("gst_number", { length: 15 }),
  shopPhoto: text("shop_photo"),
  bio: text("bio"),
  rating: numeric("rating").default("0"),
  isAvailable: boolean("is_available").default(true),
  isVerified: boolean("is_verified").default(false),
  subscriptionActive: boolean("subscription_active").default(false),
  requestTypes: text("request_types").array(),
  serviceTypes: text("service_types").array(),
}, (table) => ({
  shopDistrictIdx: index("providers_shop_district_idx").on(table.shopDistrict),
}));

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id").references(() => providers.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  price: numeric("price").notNull(),
  category: text("category").notNull(),
});

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  customerId: varchar("customer_id").references(() => users.id).notNull(),
  providerId: integer("provider_id").references(() => providers.id),
  status: text("status").notNull().default("new"), // new, assigned, site_visit_scheduled, site_visit_done, quotation_sent, quotation_approved, work_in_progress, work_completed, payment_pending, payment_collected, closed, cancelled
  source: text("source").default("web"), // web, call, manual
  description: text("description").notNull(),
  priority: text("priority").notNull().default("normal"), // urgent, high, normal, low
  
  // Scheduling
  siteVisitScheduledAt: timestamp("site_visit_scheduled_at"),
  siteVisitCompletedAt: timestamp("site_visit_completed_at"),
  estimatedCompletionDate: timestamp("estimated_completion_date"),
  actualCompletionDate: timestamp("actual_completion_date"),
  
  // Quotation
  quotationAmount: numeric("quotation_amount"),
  quotationNotes: text("quotation_notes"),
  quotationSentAt: timestamp("quotation_sent_at"),
  quotationApprovedAt: timestamp("quotation_approved_at"),
  
  // Payment
  paymentAmount: numeric("payment_amount"),
  paymentMethod: text("payment_method"),
  paymentCollectedAt: timestamp("payment_collected_at"),
  
  // Customer satisfaction code for closure
  satisfactionCode: varchar("satisfaction_code", { length: 6 }),
  satisfactionCodeSentAt: timestamp("satisfaction_code_sent_at"),
  satisfactionCodeVerifiedAt: timestamp("satisfaction_code_verified_at"),
  customerRating: integer("customer_rating"), // 1-5 stars
  customerFeedback: text("customer_feedback"),
  
  assignedAt: timestamp("assigned_at"),
  reassignedAt: timestamp("reassigned_at"),
  reassignmentReason: text("reassignment_reason"),
  previousProviderId: integer("previous_provider_id").references(() => providers.id),
  closedAt: timestamp("closed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const leadActivities = pgTable("lead_activities", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").references(() => leads.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  activityType: text("activity_type").notNull(), // status_change, note, site_visit, quotation, payment, call, message
  previousValue: text("previous_value"),
  newValue: text("new_value"),
  notes: text("notes"),
  isInternal: boolean("is_internal").default(false), // internal notes not visible to customer
  createdAt: timestamp("created_at").defaultNow(),
});

export const providerReviews = pgTable("provider_reviews", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id").references(() => providers.id).notNull(),
  customerId: varchar("customer_id").references(() => users.id).notNull(),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const quotations = pgTable("quotations", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id").references(() => providers.id).notNull(),
  leadId: integer("lead_id").references(() => leads.id), // null for external customers
  quotationNumber: varchar("quotation_number", { length: 20 }).notNull().unique(),
  customerType: text("customer_type").notNull().default("external"), // internal (from lead) or external
  customerName: varchar("customer_name", { length: 255 }).notNull(),
  customerPhone: varchar("customer_phone", { length: 20 }),
  customerEmail: varchar("customer_email", { length: 255 }),
  customerAddress: text("customer_address"),
  projectDescription: text("project_description"),
  status: text("status").notNull().default("draft"), // draft, sent, approved, rejected, expired
  subtotal: numeric("subtotal").notNull().default("0"),
  taxRate: numeric("tax_rate").default("18"), // GST percentage
  taxAmount: numeric("tax_amount").default("0"),
  discountAmount: numeric("discount_amount").default("0"),
  totalAmount: numeric("total_amount").notNull().default("0"),
  validUntil: timestamp("valid_until"),
  notes: text("notes"),
  termsAndConditions: text("terms_and_conditions"),
  sentAt: timestamp("sent_at"),
  approvedAt: timestamp("approved_at"),
  rejectedAt: timestamp("rejected_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const quotationItems = pgTable("quotation_items", {
  id: serial("id").primaryKey(),
  quotationId: integer("quotation_id").references(() => quotations.id).notNull(),
  description: text("description").notNull(),
  quantity: integer("quantity").notNull().default(1),
  unit: varchar("unit", { length: 20 }).default("nos"), // nos, meters, sq.ft, etc.
  unitPrice: numeric("unit_price").notNull(),
  amount: numeric("amount").notNull(),
  sortOrder: integer("sort_order").default(0),
});

export const productCategories = pgTable("product_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  isActive: boolean("is_active").default(true),
});

export const productBrands = pgTable("product_brands", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  isActive: boolean("is_active").default(true),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  brand: text("brand"),
  category: text("category"),
  customerPrice: numeric("customer_price").notNull(),
  partnerPrice: numeric("partner_price").notNull(),
  imageUrl: text("image_url"),
  inStock: boolean("in_stock").default(true),
  specifications: jsonb("specifications").$type<Record<string, string>>(),
});

export const cartItems = pgTable("cart_items", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  productId: integer("product_id").references(() => products.id).notNull(),
  quantity: integer("quantity").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  status: text("status").notNull().default("pending"), // pending, payment_initiated, paid, failed, cancelled
  total: numeric("total").notNull(),
  userType: text("user_type").notNull().default("customer"), // customer or provider
  paymentMethod: text("payment_method"),
  paymentStatus: text("payment_status").default("pending"), // pending, success, failed
  ccavenueOrderId: text("ccavenue_order_id"),
  ccavenueTrackingId: text("ccavenue_tracking_id"),
  ccavenueBankRefNo: text("ccavenue_bank_ref_no"),
  billingName: text("billing_name"),
  billingEmail: text("billing_email"),
  billingPhone: text("billing_phone"),
  billingAddress: text("billing_address"),
  billingCity: text("billing_city"),
  billingState: text("billing_state"),
  billingZip: text("billing_zip"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").references(() => orders.id).notNull(),
  productId: integer("product_id").references(() => products.id).notNull(),
  quantity: integer("quantity").notNull(),
});

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  customerId: varchar("customer_id").references(() => users.id).notNull(),
  providerId: integer("provider_id").references(() => providers.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").references(() => conversations.id).notNull(),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptionPlans = pgTable("subscription_plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  priceInr: numeric("price_inr").notNull(),
  billingPeriod: text("billing_period").notNull().default("monthly"), // monthly, quarterly, yearly
  durationDays: integer("duration_days").notNull().default(30),
  leadLimit: integer("lead_limit"), // null = unlimited
  messageAccess: boolean("message_access").default(true),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const partnerSubscriptions = pgTable("partner_subscriptions", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id").references(() => providers.id).notNull(),
  planId: integer("plan_id").references(() => subscriptionPlans.id).notNull(),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date").notNull(),
  status: text("status").notNull().default("active"), // active, expired, cancelled, pending
  autoRenew: boolean("auto_renew").default(false),
  paymentReference: text("payment_reference"),
  cancelledAt: timestamp("cancelled_at"),
  cancellationReason: text("cancellation_reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const nvrs = pgTable("nvrs", {
  id: serial("id").primaryKey(),
  serialNumber: varchar("serial_number").notNull().unique(),
  brand: varchar("brand").notNull(),
  model: varchar("model"),
  customerId: varchar("customer_id").references(() => users.id).notNull(),
  providerId: integer("provider_id").references(() => providers.id).notNull(),
  installedAt: timestamp("installed_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const nvrIssues = pgTable("nvr_issues", {
  id: serial("id").primaryKey(),
  nvrId: integer("nvr_id").references(() => nvrs.id),
  providerId: integer("provider_id").references(() => providers.id),
  customerId: varchar("customer_id").references(() => users.id),
  externalMessageId: varchar("external_message_id").unique(),
  serialNumber: varchar("serial_number"),
  incidentType: varchar("incident_type").notNull(),
  severity: varchar("severity").notNull().default("medium"),
  occurredAt: timestamp("occurred_at"),
  reportedAt: timestamp("reported_at").defaultNow(),
  summary: text("summary").notNull(),
  description: text("description"),
  rawEmailSubject: text("raw_email_subject"),
  rawEmailBody: text("raw_email_body"),
  senderEmail: varchar("sender_email"),
  status: varchar("status").notNull().default("open"),
  resolvedAt: timestamp("resolved_at"),
  resolutionNotes: text("resolution_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: varchar("type").notNull(),
  entityType: varchar("entity_type"),
  entityId: integer("entity_id"),
  title: varchar("title").notNull(),
  message: text("message"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  readAt: timestamp("read_at"),
});

export const pushSubscriptions = pgTable("push_subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  endpoint: text("endpoint").notNull(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Bills - submitted by provider after work completion
export const bills = pgTable("bills", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").references(() => leads.id).notNull(),
  providerId: integer("provider_id").references(() => providers.id).notNull(),
  customerId: varchar("customer_id").references(() => users.id).notNull(),
  partnerAmount: numeric("partner_amount").notNull(), // Amount provider charges
  serviceChargePercent: numeric("service_charge_percent"), // Platform fee % (from settings)
  serviceChargeAmount: numeric("service_charge_amount"), // Calculated platform fee
  processingFee: numeric("processing_fee").default("0"), // Fixed processing fee
  totalAmount: numeric("total_amount"), // partnerAmount + serviceChargeAmount + processingFee
  description: text("description"), // Work description
  itemsJson: text("items_json"), // JSON array of line items
  status: text("status").notNull().default("pending"), // pending, approved, sent, paid, cancelled
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  sentToCustomerAt: timestamp("sent_to_customer_at"),
  paidAt: timestamp("paid_at"),
  paymentMethod: text("payment_method"), // razorpay, cash, bank_transfer, upi
  paymentReference: text("payment_reference"),
  // Razorpay payment fields
  razorpayOrderId: varchar("razorpay_order_id", { length: 100 }),
  razorpayPaymentId: varchar("razorpay_payment_id", { length: 100 }),
  razorpaySignature: varchar("razorpay_signature", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Provider Wallets
export const wallets = pgTable("wallets", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id").references(() => providers.id).notNull().unique(),
  balance: numeric("balance").default("0").notNull(), // Available balance
  pendingBalance: numeric("pending_balance").default("0"), // Awaiting clearance
  totalEarnings: numeric("total_earnings").default("0"), // Lifetime earnings
  totalWithdrawn: numeric("total_withdrawn").default("0"), // Lifetime withdrawals
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Wallet Transactions
export const walletTransactions = pgTable("wallet_transactions", {
  id: serial("id").primaryKey(),
  walletId: integer("wallet_id").references(() => wallets.id).notNull(),
  billId: integer("bill_id").references(() => bills.id),
  payoutRequestId: integer("payout_request_id"),
  type: text("type").notNull(), // credit, debit
  amount: numeric("amount").notNull(),
  description: text("description"),
  balanceAfter: numeric("balance_after"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Payout Requests
export const payoutRequests = pgTable("payout_requests", {
  id: serial("id").primaryKey(),
  walletId: integer("wallet_id").references(() => wallets.id).notNull(),
  providerId: integer("provider_id").references(() => providers.id).notNull(),
  amount: numeric("amount").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, processing, completed, rejected
  bankAccountName: text("bank_account_name"),
  bankAccountNumber: text("bank_account_number"),
  bankIfsc: text("bank_ifsc"),
  upiId: text("upi_id"),
  paymentMethod: text("payment_method"), // bank_transfer, upi
  processedBy: varchar("processed_by").references(() => users.id),
  processedAt: timestamp("processed_at"),
  transactionReference: text("transaction_reference"),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Billing Settings - Admin configurable charges
export const billingSettings = pgTable("billing_settings", {
  id: serial("id").primaryKey(),
  settingKey: varchar("setting_key", { length: 100 }).notNull().unique(),
  settingValue: numeric("setting_value").notNull(),
  settingLabel: varchar("setting_label", { length: 255 }),
  settingDescription: text("setting_description"),
  isActive: boolean("is_active").default(true),
  updatedBy: varchar("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Labourers - Partner's workers for insurance
export const labourers = pgTable("labourers", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id").references(() => providers.id).notNull(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  aadhaarNumber: varchar("aadhaar_number", { length: 12 }),
  aadhaarFileUrl: text("aadhaar_file_url"),
  aadhaarFileName: varchar("aadhaar_file_name", { length: 255 }),
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  adminNotes: text("admin_notes"),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  submittedAt: timestamp("submitted_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Remote Support Tariffs - Admin configurable pricing
export const supportTariffs = pgTable("support_tariffs", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: text("category").notNull(), // installation, configuration, cloud_setup, password_reset, network, recording, mobile_setup, other
  description: text("description"),
  durationMinutes: integer("duration_minutes").notNull().default(30),
  price: numeric("price").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Remote Support Tickets
export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  ticketNumber: varchar("ticket_number", { length: 20 }).notNull().unique(),
  providerId: integer("provider_id").references(() => providers.id).notNull(),
  tariffId: integer("tariff_id").references(() => supportTariffs.id).notNull(),
  status: text("status").notNull().default("pending"), // pending, scheduled, in_progress, completed, cancelled
  description: text("description").notNull(),
  attachments: text("attachments").array(), // URLs of attached images/files
  priority: text("priority").notNull().default("normal"), // urgent, high, normal, low
  assignedTo: varchar("assigned_to").references(() => users.id), // Admin user assigned
  scheduledAt: timestamp("scheduled_at"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  cancelledAt: timestamp("cancelled_at"),
  cancellationReason: text("cancellation_reason"),
  resolution: text("resolution"), // Notes about how it was resolved
  amountCharged: numeric("amount_charged"),
  walletTransactionId: integer("wallet_transaction_id").references(() => walletTransactions.id),
  roomId: varchar("room_id", { length: 100 }), // For video call room
  // Recording URLs for quality assurance
  recordingUrl: text("recording_url"), // Main call recording (combined audio/video)
  screenRecordingUrl: text("screen_recording_url"), // Screen share recording
  recordingDuration: integer("recording_duration"), // Duration in seconds
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Support Team Members - Admin users who handle support tickets
export const supportTeamMembers = pgTable("support_team_members", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  displayName: varchar("display_name", { length: 255 }).notNull(),
  specializations: text("specializations").array().default([]), // installation, configuration, cloud_setup, etc.
  status: text("status").notNull().default("active"), // active, inactive, on_leave
  isAvailable: boolean("is_available").default(true), // Can accept new tickets
  maxConcurrentTickets: integer("max_concurrent_tickets").default(5),
  currentTicketCount: integer("current_ticket_count").default(0),
  totalTicketsHandled: integer("total_tickets_handled").default(0),
  averageRating: numeric("average_rating"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Support Appointments - Time slots for remote support
export const supportAppointments = pgTable("support_appointments", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").references(() => supportTickets.id).notNull(),
  proposedBy: varchar("proposed_by").references(() => users.id).notNull(), // Who proposed this time
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  status: text("status").notNull().default("proposed"), // proposed, confirmed, rescheduled, completed, cancelled, no_show
  confirmedAt: timestamp("confirmed_at"),
  rescheduleReason: text("reschedule_reason"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: integer("entity_id").notNull(),
  entityName: text("entity_name"),
  reason: text("reason").notNull(),
  performedBy: varchar("performed_by").references(() => users.id).notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, createdAt: true });
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  providerProfile: one(providers, {
    fields: [users.id],
    references: [providers.userId],
  }),
  leads: many(leads),
  orders: many(orders),
  nvrs: many(nvrs),
}));

export const providersRelations = relations(providers, ({ one, many }) => ({
  user: one(users, {
    fields: [providers.userId],
    references: [users.id],
  }),
  services: many(services),
  leads: many(leads),
  reviews: many(providerReviews),
  nvrs: many(nvrs),
}));

export const nvrsRelations = relations(nvrs, ({ one, many }) => ({
  customer: one(users, {
    fields: [nvrs.customerId],
    references: [users.id],
  }),
  provider: one(providers, {
    fields: [nvrs.providerId],
    references: [providers.id],
  }),
  issues: many(nvrIssues),
}));

export const nvrIssuesRelations = relations(nvrIssues, ({ one }) => ({
  nvr: one(nvrs, {
    fields: [nvrIssues.nvrId],
    references: [nvrs.id],
  }),
  provider: one(providers, {
    fields: [nvrIssues.providerId],
    references: [providers.id],
  }),
  customer: one(users, {
    fields: [nvrIssues.customerId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const providerReviewsRelations = relations(providerReviews, ({ one }) => ({
  provider: one(providers, {
    fields: [providerReviews.providerId],
    references: [providers.id],
  }),
  customer: one(users, {
    fields: [providerReviews.customerId],
    references: [users.id],
  }),
}));

export const leadsRelations = relations(leads, ({ one, many }) => ({
  customer: one(users, {
    fields: [leads.customerId],
    references: [users.id],
  }),
  provider: one(providers, {
    fields: [leads.providerId],
    references: [providers.id],
  }),
  activities: many(leadActivities),
}));

export const leadActivitiesRelations = relations(leadActivities, ({ one }) => ({
  lead: one(leads, {
    fields: [leadActivities.leadId],
    references: [leads.id],
  }),
  user: one(users, {
    fields: [leadActivities.userId],
    references: [users.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  customer: one(users, {
    fields: [conversations.customerId],
    references: [users.id],
  }),
  provider: one(providers, {
    fields: [conversations.providerId],
    references: [providers.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));


export const quotationsRelations = relations(quotations, ({ one, many }) => ({
  provider: one(providers, {
    fields: [quotations.providerId],
    references: [providers.id],
  }),
  lead: one(leads, {
    fields: [quotations.leadId],
    references: [leads.id],
  }),
  items: many(quotationItems),
}));

export const quotationItemsRelations = relations(quotationItems, ({ one }) => ({
  quotation: one(quotations, {
    fields: [quotationItems.quotationId],
    references: [quotations.id],
  }),
}));

export const subscriptionPlansRelations = relations(subscriptionPlans, ({ many }) => ({
  subscriptions: many(partnerSubscriptions),
}));

export const partnerSubscriptionsRelations = relations(partnerSubscriptions, ({ one }) => ({
  provider: one(providers, {
    fields: [partnerSubscriptions.providerId],
    references: [providers.id],
  }),
  plan: one(subscriptionPlans, {
    fields: [partnerSubscriptions.planId],
    references: [subscriptionPlans.id],
  }),
}));

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProviderSchema = createInsertSchema(providers).omit({ id: true });
export const insertServiceSchema = createInsertSchema(services).omit({ id: true });
export const insertLeadSchema = createInsertSchema(leads).omit({ id: true, createdAt: true, updatedAt: true, status: true, providerId: true, source: true, assignedAt: true });
export const insertLeadActivitySchema = createInsertSchema(leadActivities).omit({ id: true, createdAt: true });
export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export const insertCartItemSchema = createInsertSchema(cartItems).omit({ id: true, createdAt: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true });
export const insertReviewSchema = createInsertSchema(providerReviews).omit({ id: true, createdAt: true });
export const insertConversationSchema = createInsertSchema(conversations).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true, isRead: true });
export const insertProductCategorySchema = createInsertSchema(productCategories).omit({ id: true });
export const insertProductBrandSchema = createInsertSchema(productBrands).omit({ id: true });
export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({ id: true, createdAt: true });
export const insertPartnerSubscriptionSchema = createInsertSchema(partnerSubscriptions).omit({ id: true, createdAt: true });
export const insertNvrSchema = createInsertSchema(nvrs).omit({ id: true, createdAt: true, updatedAt: true });
export const insertNvrIssueSchema = createInsertSchema(nvrIssues).omit({ id: true, createdAt: true, updatedAt: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export const insertPushSubscriptionSchema = createInsertSchema(pushSubscriptions).omit({ id: true, createdAt: true });
export const insertQuotationSchema = createInsertSchema(quotations).omit({ id: true, createdAt: true, updatedAt: true });
export const insertQuotationItemSchema = createInsertSchema(quotationItems).omit({ id: true });
export const insertBillSchema = createInsertSchema(bills).omit({ id: true, createdAt: true, updatedAt: true });
export const insertWalletSchema = createInsertSchema(wallets).omit({ id: true, createdAt: true, updatedAt: true });
export const insertWalletTransactionSchema = createInsertSchema(walletTransactions).omit({ id: true, createdAt: true });
export const insertPayoutRequestSchema = createInsertSchema(payoutRequests).omit({ id: true, createdAt: true, updatedAt: true });
export const insertBillingSettingSchema = createInsertSchema(billingSettings).omit({ id: true, createdAt: true, updatedAt: true });
export const insertLabourerSchema = createInsertSchema(labourers).omit({ id: true, createdAt: true, updatedAt: true, submittedAt: true, reviewedAt: true, reviewedBy: true, status: true });
export const insertSupportTariffSchema = createInsertSchema(supportTariffs).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({ id: true, createdAt: true, updatedAt: true, ticketNumber: true });
export const insertSupportAppointmentSchema = createInsertSchema(supportAppointments).omit({ id: true, createdAt: true });
export const insertSupportTeamMemberSchema = createInsertSchema(supportTeamMembers).omit({ id: true, createdAt: true, updatedAt: true, currentTicketCount: true, totalTicketsHandled: true });

// System Settings - Admin configurable settings for SMS, WhatsApp, etc.
export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  category: varchar("category", { length: 50 }).notNull(), // sms, whatsapp, email, general
  settingKey: varchar("setting_key", { length: 100 }).notNull(),
  settingValue: text("setting_value"),
  settingLabel: varchar("setting_label", { length: 255 }),
  settingDescription: text("setting_description"),
  isEncrypted: boolean("is_encrypted").default(false), // for sensitive values like API keys
  isActive: boolean("is_active").default(true),
  updatedBy: varchar("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSystemSettingSchema = createInsertSchema(systemSettings).omit({ id: true, createdAt: true, updatedAt: true });

// Admin RBAC - Roles and Permissions
export const adminRoles = pgTable("admin_roles", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  description: text("description"),
  permissions: text("permissions").array().notNull().default([]),
  isSystem: boolean("is_system").default(false), // system roles can't be deleted
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Link admin users to roles (users with role='admin' can have admin_roles)
export const adminUserRoles = pgTable("admin_user_roles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  adminRoleId: integer("admin_role_id").references(() => adminRoles.id).notNull(),
  assignedAt: timestamp("assigned_at").defaultNow(),
  assignedBy: varchar("assigned_by").references(() => users.id),
});

export const insertAdminRoleSchema = createInsertSchema(adminRoles).omit({ id: true, createdAt: true, updatedAt: true });
export const insertAdminUserRoleSchema = createInsertSchema(adminUserRoles).omit({ id: true, assignedAt: true });

// Broadcast Templates - Reusable message templates
export const broadcastTemplates = pgTable("broadcast_templates", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  content: text("content").notNull(),
  channel: varchar("channel", { length: 20 }).notNull().default("both"), // whatsapp, sms, both
  category: varchar("category", { length: 50 }), // promotional, transactional, alert
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Broadcast Campaigns - Main broadcast records
export const broadcastCampaigns = pgTable("broadcast_campaigns", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  message: text("message").notNull(),
  channel: varchar("channel", { length: 20 }).notNull(), // whatsapp, sms, both
  audienceType: varchar("audience_type", { length: 50 }).notNull(), // all_partners, all_customers, specific_users, custom_numbers
  audienceFilter: jsonb("audience_filter").$type<{
    districts?: string[];
    cities?: string[];
    subscriptionStatus?: string;
    userIds?: string[];
    phoneNumbers?: string[];
  }>(),
  templateId: integer("template_id").references(() => broadcastTemplates.id),
  status: varchar("status", { length: 20 }).notNull().default("draft"), // draft, scheduled, sending, completed, failed, cancelled
  scheduledAt: timestamp("scheduled_at"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  totalRecipients: integer("total_recipients").default(0),
  sentCount: integer("sent_count").default(0),
  deliveredCount: integer("delivered_count").default(0),
  failedCount: integer("failed_count").default(0),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Broadcast Recipients - Individual recipient delivery status
export const broadcastRecipients = pgTable("broadcast_recipients", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").references(() => broadcastCampaigns.id).notNull(),
  userId: varchar("user_id").references(() => users.id),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  recipientName: varchar("recipient_name", { length: 255 }),
  recipientType: varchar("recipient_type", { length: 20 }), // partner, customer, custom
  whatsappStatus: varchar("whatsapp_status", { length: 20 }).default("pending"), // pending, sent, delivered, failed
  smsStatus: varchar("sms_status", { length: 20 }).default("pending"), // pending, sent, delivered, failed
  whatsappSentAt: timestamp("whatsapp_sent_at"),
  smsSentAt: timestamp("sms_sent_at"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  campaignIdIdx: index("broadcast_recipients_campaign_id_idx").on(table.campaignId),
}));

export const insertBroadcastTemplateSchema = createInsertSchema(broadcastTemplates).omit({ id: true, createdAt: true, updatedAt: true });
export const insertBroadcastCampaignSchema = createInsertSchema(broadcastCampaigns).omit({ id: true, createdAt: true, updatedAt: true, status: true, startedAt: true, completedAt: true, totalRecipients: true, sentCount: true, deliveredCount: true, failedCount: true });
export const insertBroadcastRecipientSchema = createInsertSchema(broadcastRecipients).omit({ id: true, createdAt: true });

export type User = typeof users.$inferSelect;
export type Provider = typeof providers.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type ProviderReview = typeof providerReviews.$inferSelect;
export type ProductCategory = typeof productCategories.$inferSelect;
export type ProductBrand = typeof productBrands.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertProvider = z.infer<typeof insertProviderSchema>;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type InsertProductCategory = z.infer<typeof insertProductCategorySchema>;
export type InsertProductBrand = z.infer<typeof insertProductBrandSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type PartnerSubscription = typeof partnerSubscriptions.$inferSelect;
export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type InsertPartnerSubscription = z.infer<typeof insertPartnerSubscriptionSchema>;
export type Nvr = typeof nvrs.$inferSelect;
export type InsertNvr = z.infer<typeof insertNvrSchema>;
export type NvrIssue = typeof nvrIssues.$inferSelect;
export type InsertNvrIssue = z.infer<typeof insertNvrIssueSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type PushSubscription = typeof pushSubscriptions.$inferSelect;
export type InsertPushSubscription = z.infer<typeof insertPushSubscriptionSchema>;
export type LeadActivity = typeof leadActivities.$inferSelect;
export type InsertLeadActivity = z.infer<typeof insertLeadActivitySchema>;
export type Quotation = typeof quotations.$inferSelect;
export type InsertQuotation = z.infer<typeof insertQuotationSchema>;
export type QuotationItem = typeof quotationItems.$inferSelect;
export type InsertQuotationItem = z.infer<typeof insertQuotationItemSchema>;
export type Bill = typeof bills.$inferSelect;
export type InsertBill = z.infer<typeof insertBillSchema>;
export type Wallet = typeof wallets.$inferSelect;
export type InsertWallet = z.infer<typeof insertWalletSchema>;
export type WalletTransaction = typeof walletTransactions.$inferSelect;
export type InsertWalletTransaction = z.infer<typeof insertWalletTransactionSchema>;
export type PayoutRequest = typeof payoutRequests.$inferSelect;
export type InsertPayoutRequest = z.infer<typeof insertPayoutRequestSchema>;
export type BillingSetting = typeof billingSettings.$inferSelect;
export type InsertBillingSetting = z.infer<typeof insertBillingSettingSchema>;
export type Labourer = typeof labourers.$inferSelect;
export type InsertLabourer = z.infer<typeof insertLabourerSchema>;
export type SupportTariff = typeof supportTariffs.$inferSelect;
export type InsertSupportTariff = z.infer<typeof insertSupportTariffSchema>;
export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;
export type SupportAppointment = typeof supportAppointments.$inferSelect;
export type InsertSupportAppointment = z.infer<typeof insertSupportAppointmentSchema>;
export type SupportTeamMember = typeof supportTeamMembers.$inferSelect;
export type InsertSupportTeamMember = z.infer<typeof insertSupportTeamMemberSchema>;
export type AdminRole = typeof adminRoles.$inferSelect;
export type InsertAdminRole = z.infer<typeof insertAdminRoleSchema>;
export type AdminUserRole = typeof adminUserRoles.$inferSelect;
export type InsertAdminUserRole = z.infer<typeof insertAdminUserRoleSchema>;
export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = z.infer<typeof insertSystemSettingSchema>;
export type BroadcastTemplate = typeof broadcastTemplates.$inferSelect;
export type InsertBroadcastTemplate = z.infer<typeof insertBroadcastTemplateSchema>;
export type BroadcastCampaign = typeof broadcastCampaigns.$inferSelect;
export type InsertBroadcastCampaign = z.infer<typeof insertBroadcastCampaignSchema>;
export type BroadcastRecipient = typeof broadcastRecipients.$inferSelect;
export type InsertBroadcastRecipient = z.infer<typeof insertBroadcastRecipientSchema>;

// Available admin permissions
export const ADMIN_PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: "dashboard:view",
  
  // Customers
  CUSTOMERS_VIEW: "customers:view",
  CUSTOMERS_MANAGE: "customers:manage",
  
  // Partners/Providers
  PARTNERS_VIEW: "partners:view",
  PARTNERS_MANAGE: "partners:manage",
  
  // Products
  PRODUCTS_VIEW: "products:view",
  PRODUCTS_MANAGE: "products:manage",
  
  // Orders
  ORDERS_VIEW: "orders:view",
  ORDERS_MANAGE: "orders:manage",
  
  // Leads
  LEADS_VIEW: "leads:view",
  LEADS_MANAGE: "leads:manage",
  LEADS_ASSIGN: "leads:assign",
  
  // Billing
  BILLING_VIEW: "billing:view",
  BILLING_MANAGE: "billing:manage",
  
  // NVRs
  NVRS_VIEW: "nvrs:view",
  NVRS_MANAGE: "nvrs:manage",
  
  // NVR Issues
  NVR_ISSUES_VIEW: "nvr_issues:view",
  NVR_ISSUES_MANAGE: "nvr_issues:manage",
  
  // Workers/Labourers
  WORKERS_VIEW: "workers:view",
  WORKERS_MANAGE: "workers:manage",
  
  // Plans
  PLANS_VIEW: "plans:view",
  PLANS_MANAGE: "plans:manage",
  
  // Settings
  SETTINGS_VIEW: "settings:view",
  SETTINGS_MANAGE: "settings:manage",
  
  // Remote Support
  SUPPORT_VIEW: "support:view",
  SUPPORT_MANAGE: "support:manage",
  
  // Admin Roles (Super Admin only)
  ROLES_VIEW: "roles:view",
  ROLES_MANAGE: "roles:manage",
  
  // Broadcast Notifications
  BROADCAST_VIEW: "broadcast:view",
  BROADCAST_MANAGE: "broadcast:manage",
} as const;

export type AdminPermission = typeof ADMIN_PERMISSIONS[keyof typeof ADMIN_PERMISSIONS];
