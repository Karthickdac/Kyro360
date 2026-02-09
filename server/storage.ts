import { db } from "./db";
import {
  users, providers, services, leads, leadActivities, products, orders, orderItems, providerReviews, conversations, messages,
  productCategories, productBrands, cartItems, subscriptionPlans, partnerSubscriptions, nvrs, nvrIssues, notifications, pushSubscriptions,
  quotations, quotationItems, bills, wallets, walletTransactions, payoutRequests, billingSettings, labourers, adminRoles, adminUserRoles,
  systemSettings, supportTariffs, supportTickets, supportAppointments, supportTeamMembers,
  broadcastTemplates, broadcastCampaigns, broadcastRecipients, auditLogs,
  type User, type Provider, type InsertProvider, type Service, type InsertService,
  type Lead, type InsertLead, type Product, type InsertProduct, type Order, type InsertOrder, type OrderItem,
  type ProviderReview, type InsertReview, type Conversation, type Message, type InsertMessage,
  type ProductCategory, type ProductBrand, type CartItem,
  type SubscriptionPlan, type InsertSubscriptionPlan, type PartnerSubscription, type InsertPartnerSubscription,
  type Nvr, type InsertNvr, type NvrIssue, type InsertNvrIssue, type Notification, type InsertNotification,
  type PushSubscription, type InsertPushSubscription,
  type LeadActivity, type InsertLeadActivity,
  type Quotation, type InsertQuotation, type QuotationItem, type InsertQuotationItem,
  type Bill, type InsertBill, type Wallet, type InsertWallet, type WalletTransaction, type InsertWalletTransaction,
  type PayoutRequest, type InsertPayoutRequest,
  type BillingSetting, type InsertBillingSetting,
  type Labourer, type InsertLabourer,
  type AdminRole, type InsertAdminRole, type AdminUserRole, type InsertAdminUserRole,
  type SystemSetting, type InsertSystemSetting,
  type SupportTariff, type InsertSupportTariff, type SupportTicket, type InsertSupportTicket,
  type SupportAppointment, type InsertSupportAppointment,
  type SupportTeamMember, type InsertSupportTeamMember,
  type BroadcastTemplate, type InsertBroadcastTemplate, type BroadcastCampaign, type InsertBroadcastCampaign,
  type BroadcastRecipient, type InsertBroadcastRecipient,
  type AuditLog, type InsertAuditLog
} from "@shared/schema";
import { type UpsertUser } from "@shared/models/auth";
import { eq, ilike, and, desc, avg, sql, or, count, inArray, notInArray, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User & Auth
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByPhone(phoneNumber: string): Promise<User | undefined>;
  getUsersByRole(role: string): Promise<User[]>;
  getAllUsers(): Promise<User[]>;
  getCustomersWithFilters(filters: { search?: string; district?: string; city?: string; page?: number; limit?: number }): Promise<{ data: User[]; total: number }>;
  getDashboardStats(): Promise<{
    totalLeads: number;
    newLeads: number;
    completedLeads: number;
    totalProviders: number;
    totalCustomers: number;
    totalNvrs: number;
    totalSales: number;
    totalOrders: number;
    leadsByStatus: { status: string; count: number }[];
    salesByMonth: { month: string; amount: number }[];
    leadsByMonth: { month: string; count: number }[];
  }>;
  getCustomersByReferredProvider(providerId: number): Promise<User[]>;
  getUsersByIds(ids: string[]): Promise<User[]>;
  createUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  deleteUser(id: string): Promise<void>;
  canDeleteUser(id: string): Promise<{ canDelete: boolean; reason?: string }>;
  upgradeCustomerToPartner(userId: string): Promise<Provider>;

  // Impersonation tokens
  setImpersonationToken(token: string, data: { userId: string; role: string; expiresAt: number }): Promise<void>;
  getImpersonationToken(token: string): Promise<{ userId: string; role: string; expiresAt: number } | undefined>;
  deleteImpersonationToken(token: string): Promise<void>;
  cleanupImpersonationTokens(): Promise<void>;

  // Providers
  getProvider(id: number): Promise<Provider | undefined>;
  getProviderByUserId(userId: string): Promise<Provider | undefined>;
  getProviderByShopContact(shopContact: string): Promise<Provider | undefined>;
  getProviders(search?: string): Promise<Provider[]>;
  getProvidersWithUsers(filters: { search?: string; district?: string; city?: string; requestType?: string; serviceType?: string; page?: number; limit?: number }): Promise<{ data: (Provider & { user: User | null })[]; total: number }>;
  getPartnersWithFilters(filters: { search?: string; district?: string; city?: string; status?: string; page?: number; limit?: number }): Promise<{ data: Provider[]; total: number }>;
  createProvider(provider: InsertProvider): Promise<Provider>;
  updateProvider(id: number, updates: Partial<InsertProvider>): Promise<Provider>;
  deleteProvider(id: number): Promise<void>;
  canDeleteProvider(id: number): Promise<{ canDelete: boolean; reason?: string }>;

  // Services
  getServices(providerId?: number, category?: string): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;

  // Leads
  getLeads(role?: string, userId?: string): Promise<Lead[]>;
  getLead(id: number): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: number, updates: Partial<Lead>): Promise<Lead>;
  deleteLead(id: number): Promise<void>;
  createLeadFromCall(customerId: string, providerId: number, description: string): Promise<Lead>;
  getLeadsWithDetails(): Promise<(Lead & { customerName?: string; customerPhone?: string; customerCity?: string; customerDistrict?: string; providerName?: string; providerPhone?: string })[]>;
  
  // Lead Activities
  getLeadActivities(leadId: number): Promise<(LeadActivity & { userName?: string })[]>;
  createLeadActivity(activity: InsertLeadActivity): Promise<LeadActivity>;

  // Reviews
  getProviderReviews(providerId: number): Promise<(ProviderReview & { customerName: string })[]>;
  createReview(review: InsertReview): Promise<ProviderReview>;
  getProviderAverageRating(providerId: number): Promise<number>;

  // Products & Orders
  getProducts(): Promise<Product[]>;
  getProductsPaginated(page?: number, limit?: number, search?: string, category?: string): Promise<{ products: Product[]; total: number; page: number; limit: number; totalPages: number }>;
  createProduct(product: { name: string; customerPrice: number; partnerPrice: number; description?: string | null; brand?: string | null; category?: string | null; imageUrl?: string | null; inStock?: boolean }): Promise<Product>;
  updateProduct(id: number, updates: { name?: string; customerPrice?: number; partnerPrice?: number; description?: string | null; brand?: string | null; category?: string | null; imageUrl?: string | null; inStock?: boolean }): Promise<Product>;
  deleteProduct(id: number): Promise<void>;
  createOrder(userId: string, items: { productId: number, quantity: number }[], isPartner?: boolean): Promise<Order>;

  // Conversations & Messages
  getOrCreateConversation(customerId: string, providerId: number): Promise<Conversation>;
  getConversation(id: number): Promise<Conversation | undefined>;
  getConversationMessages(conversationId: number): Promise<(Message & { senderName: string })[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(conversationId: number, userId: string): Promise<void>;
  getUserConversations(userId: string): Promise<(Conversation & { lastMessage?: string; unreadCount: number; customerName?: string; providerName?: string })[]>;

  // Product Categories & Brands
  getProductCategories(): Promise<ProductCategory[]>;
  createProductCategory(name: string): Promise<ProductCategory>;
  updateProductCategory(id: number, name: string, isActive: boolean): Promise<ProductCategory>;
  deleteProductCategory(id: number): Promise<void>;
  getProductBrands(): Promise<ProductBrand[]>;
  createProductBrand(name: string): Promise<ProductBrand>;
  updateProductBrand(id: number, name: string, isActive: boolean): Promise<ProductBrand>;
  deleteProductBrand(id: number): Promise<void>;

  // Cart
  getCartItems(userId: string): Promise<(CartItem & { product: Product })[]>;
  addToCart(userId: string, productId: number, quantity: number): Promise<CartItem>;
  updateCartItemQuantity(id: number, quantity: number): Promise<CartItem>;
  removeFromCart(id: number): Promise<void>;
  clearCart(userId: string): Promise<void>;

  // Orders with payment
  getOrder(id: number): Promise<Order | undefined>;
  getOrderByCcavenueId(ccavenueOrderId: string): Promise<Order | undefined>;
  getOrderWithItems(id: number): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined>;
  getUserOrders(userId: string): Promise<Order[]>;
  getUserOrdersWithItems(userId: string): Promise<(Order & { items: (OrderItem & { product: Product })[] })[]>;
  getAllOrders(): Promise<(Order & { items: (OrderItem & { product: Product })[] })[]>;
  createOrderFromCart(userId: string, userType: string, billingInfo: { name: string; email: string; phone: string; address?: string; city?: string; state?: string; zip?: string }): Promise<Order>;
  updateOrderPayment(orderId: number, updates: { status?: string; paymentStatus?: string; paymentMethod?: string; ccavenueOrderId?: string; ccavenueTrackingId?: string; ccavenueBankRefNo?: string }): Promise<Order>;
  updateOrderStatus(orderId: number, status: string): Promise<Order>;

  // Subscription Plans
  getSubscriptionPlans(activeOnly?: boolean): Promise<SubscriptionPlan[]>;
  getSubscriptionPlan(id: number): Promise<SubscriptionPlan | undefined>;
  createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan>;
  updateSubscriptionPlan(id: number, updates: Partial<InsertSubscriptionPlan>): Promise<SubscriptionPlan>;
  deleteSubscriptionPlan(id: number): Promise<void>;

  // Partner Subscriptions
  getPartnerSubscription(id: number): Promise<PartnerSubscription | undefined>;
  getActiveSubscriptionForProvider(providerId: number): Promise<(PartnerSubscription & { plan: SubscriptionPlan }) | undefined>;
  getProviderSubscriptions(providerId: number): Promise<(PartnerSubscription & { plan: SubscriptionPlan })[]>;
  getAllPartnerSubscriptions(): Promise<(PartnerSubscription & { plan: SubscriptionPlan; providerName: string })[]>;
  createPartnerSubscription(subscription: InsertPartnerSubscription): Promise<PartnerSubscription>;
  updatePartnerSubscription(id: number, updates: Partial<PartnerSubscription>): Promise<PartnerSubscription>;
  cancelPartnerSubscription(id: number, reason: string): Promise<PartnerSubscription>;

  // NVR Management
  getNvrs(): Promise<(Nvr & { customerName: string; customerPhone: string; providerName: string })[]>;
  getNvrsByProvider(providerId: number): Promise<(Nvr & { customerName: string; customerPhone: string })[]>;
  getNvrsByCustomer(customerId: string): Promise<(Nvr & { providerName: string; providerPhone: string })[]>;
  getNvr(id: number): Promise<Nvr | undefined>;
  getNvrBySerialNumber(serialNumber: string): Promise<Nvr | undefined>;
  createNvr(nvr: InsertNvr): Promise<Nvr>;
  updateNvr(id: number, updates: Partial<Nvr>): Promise<Nvr>;
  deleteNvr(id: number): Promise<void>;

  // NVR Issues
  getNvrIssuesPaginated(filters?: { status?: string; severity?: string; providerId?: number; customerId?: string; fromDate?: string; toDate?: string; search?: string; page?: number; limit?: number }): Promise<{ data: (NvrIssue & { nvrSerial?: string; customerName?: string; providerName?: string })[]; total: number; page: number; limit: number; totalPages: number; statusCounts: { open: number; resolved: number; unmatched: number } }>;
  getNvrIssues(filters?: { status?: string; severity?: string; providerId?: number; customerId?: string }): Promise<(NvrIssue & { nvrSerial?: string; customerName?: string; providerName?: string })[]>;
  getNvrIssuesByProvider(providerId: number): Promise<(NvrIssue & { nvrSerial?: string; customerName?: string })[]>;
  getNvrIssuesByCustomer(customerId: string): Promise<(NvrIssue & { nvrSerial?: string; providerName?: string })[]>;
  getNvrIssue(id: number): Promise<NvrIssue | undefined>;
  getNvrIssueByExternalId(externalMessageId: string): Promise<NvrIssue | undefined>;
  createNvrIssue(issue: InsertNvrIssue): Promise<NvrIssue>;
  updateNvrIssue(id: number, updates: Partial<NvrIssue>): Promise<NvrIssue>;
  deleteNvrIssue(id: number): Promise<void>;

  // Notifications
  getNotifications(userId: string, unreadOnly?: boolean): Promise<Notification[]>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: number): Promise<Notification>;
  markAllNotificationsAsRead(userId: string): Promise<void>;

  // Push Subscriptions
  getPushSubscriptions(userId: string): Promise<PushSubscription[]>;
  getAllPushSubscriptionsForUsers(userIds: string[]): Promise<PushSubscription[]>;
  createPushSubscription(subscription: InsertPushSubscription): Promise<PushSubscription>;
  deletePushSubscription(endpoint: string): Promise<void>;

  // Quotations
  getQuotationsByProvider(providerId: number): Promise<(Quotation & { items: QuotationItem[]; providerName: string })[]>;
  getQuotation(id: number): Promise<(Quotation & { items: QuotationItem[]; providerName: string }) | undefined>;
  getQuotationByLeadId(leadId: number): Promise<Quotation | undefined>;
  getQuotationItems(quotationId: number): Promise<QuotationItem[]>;
  createQuotation(quotation: InsertQuotation, items: InsertQuotationItem[]): Promise<Quotation & { items: QuotationItem[] }>;
  updateQuotation(id: number, updates: Partial<Quotation>, items?: InsertQuotationItem[]): Promise<Quotation & { items: QuotationItem[] }>;
  deleteQuotation(id: number): Promise<void>;
  generateQuotationNumber(providerId: number): Promise<string>;

  // Bills
  getBills(filters?: { providerId?: number; customerId?: string; leadId?: number; status?: string }): Promise<(Bill & { providerName?: string; customerName?: string; customerPhone?: string })[]>;
  getBill(id: number): Promise<(Bill & { providerName?: string; customerName?: string; customerPhone?: string }) | undefined>;
  getBillByLead(leadId: number): Promise<Bill | undefined>;
  createBill(bill: InsertBill): Promise<Bill>;
  updateBill(id: number, updates: Partial<Bill>): Promise<Bill>;

  // Wallets
  getWallet(providerId: number): Promise<Wallet | undefined>;
  getOrCreateWallet(providerId: number): Promise<Wallet>;
  updateWallet(providerId: number, updates: Partial<Wallet>): Promise<Wallet>;
  getWalletTransactions(walletId: number): Promise<WalletTransaction[]>;
  getAllWalletTransactions(): Promise<WalletTransaction[]>;
  createWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction>;

  // Payout Requests
  getPayoutRequests(filters?: { providerId?: number; status?: string }): Promise<(PayoutRequest & { providerName?: string })[]>;
  getPayoutRequest(id: number): Promise<PayoutRequest | undefined>;
  createPayoutRequest(request: InsertPayoutRequest): Promise<PayoutRequest>;
  updatePayoutRequest(id: number, updates: Partial<PayoutRequest>): Promise<PayoutRequest>;

  // Billing Settings
  getBillingSettings(): Promise<BillingSetting[]>;
  getBillingSetting(key: string): Promise<BillingSetting | undefined>;
  updateBillingSetting(key: string, value: number, updatedBy: string): Promise<BillingSetting>;
  createBillingSetting(setting: InsertBillingSetting): Promise<BillingSetting>;

  // Labourers
  getLabourersByProvider(providerId: number): Promise<Labourer[]>;
  getLabourer(id: number): Promise<(Labourer & { providerName: string }) | undefined>;
  getAllLabourers(status?: string): Promise<(Labourer & { providerName: string })[]>;
  createLabourer(labourer: InsertLabourer): Promise<Labourer>;
  updateLabourer(id: number, updates: Partial<Labourer>): Promise<Labourer>;
  deleteLabourer(id: number): Promise<void>;

  // Admin RBAC
  getAdminRoles(): Promise<AdminRole[]>;
  getAdminRole(id: number): Promise<AdminRole | undefined>;
  getAdminRoleByName(name: string): Promise<AdminRole | undefined>;
  createAdminRole(role: InsertAdminRole): Promise<AdminRole>;
  updateAdminRole(id: number, updates: Partial<AdminRole>): Promise<AdminRole>;
  deleteAdminRole(id: number): Promise<void>;
  getUserAdminRole(userId: string): Promise<(AdminUserRole & { role: AdminRole }) | undefined>;
  getAdminUsersWithRoles(): Promise<(User & { adminRole?: AdminRole })[]>;
  assignAdminRole(userId: string, adminRoleId: number, assignedBy: string): Promise<AdminUserRole>;
  removeAdminRole(userId: string): Promise<void>;
  getUserPermissions(userId: string): Promise<string[]>;

  // System Settings
  getSystemSettings(category?: string): Promise<SystemSetting[]>;
  getSystemSetting(category: string, key: string): Promise<SystemSetting | undefined>;
  updateSystemSetting(category: string, key: string, value: string, updatedBy: string): Promise<SystemSetting>;
  createSystemSetting(setting: InsertSystemSetting): Promise<SystemSetting>;

  // Support Tariffs
  getSupportTariffs(activeOnly?: boolean): Promise<SupportTariff[]>;
  getSupportTariff(id: number): Promise<SupportTariff | undefined>;
  createSupportTariff(tariff: InsertSupportTariff): Promise<SupportTariff>;
  updateSupportTariff(id: number, updates: Partial<InsertSupportTariff>): Promise<SupportTariff>;
  deleteSupportTariff(id: number): Promise<void>;

  // Support Tickets
  getSupportTickets(filters?: { status?: string; providerId?: number; assignedTo?: string }): Promise<(SupportTicket & { providerName?: string; tariffName?: string; tariffCategory?: string; tariffDuration?: number; tariffPrice?: string; assignedName?: string })[]>;
  getSupportTicket(id: number): Promise<(SupportTicket & { providerName?: string; tariffName?: string; tariffCategory?: string; tariffDuration?: number; tariffPrice?: string; assignedName?: string }) | undefined>;
  getSupportTicketEnriched(id: number): Promise<(SupportTicket & { providerName?: string; providerPhone?: string; shopName?: string; tariffName?: string; tariffCategory?: string; tariffDuration?: number; tariffPrice?: string; assignedToName?: string }) | undefined>;
  getSupportTicketByNumber(ticketNumber: string): Promise<SupportTicket | undefined>;
  createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket>;
  updateSupportTicket(id: number, updates: Partial<SupportTicket>): Promise<SupportTicket>;
  getProviderSupportTickets(providerId: number): Promise<SupportTicket[]>;

  // Support Appointments
  getSupportAppointments(ticketId: number): Promise<SupportAppointment[]>;
  createSupportAppointment(appointment: InsertSupportAppointment): Promise<SupportAppointment>;
  updateSupportAppointment(id: number, updates: Partial<SupportAppointment>): Promise<SupportAppointment>;
  getUpcomingAppointments(userId?: string): Promise<(SupportAppointment & { ticketNumber?: string; providerName?: string })[]>;

  // Support Dashboard Stats
  getSupportDashboardStats(): Promise<{
    totalTickets: number;
    pendingTickets: number;
    completedTickets: number;
    inProgressTickets: number;
    totalRevenue: number;
    averageSessionMinutes: number;
    ticketsByStatus: { status: string; count: number }[];
    ticketsByCategory: { category: string; count: number }[];
    revenueByMonth: { month: string; amount: number }[];
    ticketsByMonth: { month: string; count: number }[];
    recentTickets: (SupportTicket & { providerName?: string; tariffName?: string })[];
    topProviders: { providerId: number; providerName: string; ticketCount: number }[];
  }>;

  // Support Team Members
  getSupportTeamMembers(): Promise<(SupportTeamMember & { username?: string; email?: string })[]>;
  getSupportTeamMember(id: number): Promise<(SupportTeamMember & { username?: string; email?: string }) | undefined>;
  getSupportTeamMemberByUserId(userId: string): Promise<SupportTeamMember | undefined>;
  createSupportTeamMember(member: InsertSupportTeamMember): Promise<SupportTeamMember>;
  updateSupportTeamMember(id: number, updates: Partial<SupportTeamMember>): Promise<SupportTeamMember>;
  deleteSupportTeamMember(id: number): Promise<void>;
  getAvailableSupportTeamMembers(): Promise<(SupportTeamMember & { username?: string })[]>;
  incrementTeamMemberTicketCount(userId: string): Promise<void>;
  decrementTeamMemberTicketCount(userId: string): Promise<void>;
  getAdminUsersForSupportTeam(): Promise<{ id: string; username: string | null; firstName: string | null; lastName: string | null }[]>;

  // Broadcast Templates
  getBroadcastTemplates(): Promise<BroadcastTemplate[]>;
  getBroadcastTemplate(id: number): Promise<BroadcastTemplate | undefined>;
  createBroadcastTemplate(template: InsertBroadcastTemplate): Promise<BroadcastTemplate>;
  updateBroadcastTemplate(id: number, updates: Partial<BroadcastTemplate>): Promise<BroadcastTemplate>;
  deleteBroadcastTemplate(id: number): Promise<void>;

  // Broadcast Campaigns
  getBroadcastCampaigns(): Promise<BroadcastCampaign[]>;
  getBroadcastCampaign(id: number): Promise<BroadcastCampaign | undefined>;
  createBroadcastCampaign(campaign: InsertBroadcastCampaign): Promise<BroadcastCampaign>;
  updateBroadcastCampaign(id: number, updates: Partial<BroadcastCampaign>): Promise<BroadcastCampaign>;
  deleteBroadcastCampaign(id: number): Promise<void>;

  // Broadcast Recipients
  getBroadcastRecipientsByCampaign(campaignId: number): Promise<BroadcastRecipient[]>;
  createBroadcastRecipient(recipient: InsertBroadcastRecipient): Promise<BroadcastRecipient>;
  updateBroadcastRecipient(id: number, updates: Partial<BroadcastRecipient>): Promise<BroadcastRecipient>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: UpsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getUserByPhone(phoneNumber: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phoneNumber, phoneNumber));
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async canDeleteUser(id: string): Promise<{ canDelete: boolean; reason?: string }> {
    // Check if user has any leads (as customer)
    const userLeads = await db.select({ count: sql<number>`count(*)::int` }).from(leads).where(eq(leads.customerId, id));
    if (userLeads[0]?.count > 0) {
      return { canDelete: false, reason: `Customer has ${userLeads[0].count} service request(s)` };
    }
    
    // Check if user has any orders
    const userOrders = await db.select({ count: sql<number>`count(*)::int` }).from(orders).where(eq(orders.userId, id));
    if (userOrders[0]?.count > 0) {
      return { canDelete: false, reason: `Customer has ${userOrders[0].count} order(s)` };
    }
    
    return { canDelete: true };
  }

  async upgradeCustomerToPartner(userId: string): Promise<Provider> {
    // Get the customer first
    const [customer] = await db.select().from(users).where(eq(users.id, userId));
    if (!customer) {
      throw new Error("User not found");
    }
    if (customer.role !== "customer") {
      throw new Error("User is not a customer");
    }

    // Use transaction to ensure atomicity
    return await db.transaction(async (tx) => {
      // Update user role to provider
      await tx.update(users).set({ role: "provider" }).where(eq(users.id, userId));

      // Create provider profile
      const [provider] = await tx.insert(providers).values({
        userId: userId,
        ownerName: customer.fullName || "",
        shopName: "",
        shopAddress: customer.address || "",
        shopDistrict: customer.district || "",
        shopCity: customer.city || "",
        shopPinCode: "",
        shopContact: customer.phoneNumber || "",
        bio: "",
        isAvailable: true,
        isVerified: false,
        subscriptionActive: false,
        requestTypes: [],
        serviceTypes: [],
      }).returning();

      return provider;
    });
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role));
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getCustomersWithFilters(filters: { search?: string; district?: string; city?: string; page?: number; limit?: number }): Promise<{ data: User[]; total: number }> {
    const { search, district, city, page = 1, limit = 20 } = filters;
    const conditions = [eq(users.role, "customer")];
    
    if (search) {
      conditions.push(
        or(
          ilike(users.fullName, `%${search}%`),
          ilike(users.phoneNumber, `%${search}%`),
          ilike(users.email, `%${search}%`)
        )!
      );
    }
    
    if (district) {
      conditions.push(ilike(users.district, district));
    }
    
    if (city) {
      conditions.push(ilike(users.city, city));
    }
    
    const offset = (page - 1) * limit;
    
    const results = await db.select().from(users).where(and(...conditions)).limit(limit).offset(offset);
    const totalResult = await db.select({ count: sql<number>`count(*)::int` }).from(users).where(and(...conditions));
    
    const total = totalResult[0]?.count || 0;
    
    return { data: results, total };
  }

  async getDashboardStats(): Promise<{
    totalLeads: number;
    newLeads: number;
    completedLeads: number;
    totalProviders: number;
    totalCustomers: number;
    totalNvrs: number;
    totalSales: number;
    totalOrders: number;
    leadsByStatus: { status: string; count: number }[];
    salesByMonth: { month: string; amount: number }[];
    leadsByMonth: { month: string; count: number }[];
  }> {
    const [leadCounts] = await db.select({
      total: sql<number>`count(*)::int`,
      new: sql<number>`count(*) filter (where ${leads.status} = 'new')::int`,
      completed: sql<number>`count(*) filter (where ${leads.status} = 'completed')::int`,
    }).from(leads);
    
    const [providerCount] = await db.select({
      count: sql<number>`count(*)::int`,
    }).from(providers);

    const [customerCount] = await db.select({
      count: sql<number>`count(*) filter (where ${users.role} = 'customer')::int`,
    }).from(users);

    const [nvrCount] = await db.select({
      count: sql<number>`count(*)::int`,
    }).from(nvrs);

    const [orderCount] = await db.select({
      count: sql<number>`count(*)::int`,
    }).from(orders);

    const [salesTotal] = await db.select({
      total: sql<number>`coalesce(sum(${orders.total}), 0)::numeric`,
    }).from(orders).where(eq(orders.paymentStatus, 'paid'));

    const leadsByStatusResult = await db.select({
      status: leads.status,
      count: sql<number>`count(*)::int`,
    }).from(leads).groupBy(leads.status);

    const salesByMonthResult = await db.select({
      month: sql<string>`to_char(${orders.createdAt}, 'YYYY-MM')`,
      amount: sql<number>`coalesce(sum(${orders.total}), 0)::numeric`,
    }).from(orders)
      .where(eq(orders.paymentStatus, 'paid'))
      .groupBy(sql`to_char(${orders.createdAt}, 'YYYY-MM')`)
      .orderBy(sql`to_char(${orders.createdAt}, 'YYYY-MM')`)
      .limit(12);

    const leadsByMonthResult = await db.select({
      month: sql<string>`to_char(${leads.createdAt}, 'YYYY-MM')`,
      count: sql<number>`count(*)::int`,
    }).from(leads)
      .groupBy(sql`to_char(${leads.createdAt}, 'YYYY-MM')`)
      .orderBy(sql`to_char(${leads.createdAt}, 'YYYY-MM')`)
      .limit(12);
    
    return {
      totalLeads: leadCounts?.total || 0,
      newLeads: leadCounts?.new || 0,
      completedLeads: leadCounts?.completed || 0,
      totalProviders: providerCount?.count || 0,
      totalCustomers: customerCount?.count || 0,
      totalNvrs: nvrCount?.count || 0,
      totalSales: Number(salesTotal?.total) || 0,
      totalOrders: orderCount?.count || 0,
      leadsByStatus: leadsByStatusResult.map(r => ({ status: r.status || 'unknown', count: r.count })),
      salesByMonth: salesByMonthResult.map(r => ({ month: r.month || '', amount: Number(r.amount) })),
      leadsByMonth: leadsByMonthResult.map(r => ({ month: r.month || '', count: r.count })),
    };
  }

  async getCustomersByReferredProvider(providerId: number): Promise<User[]> {
    return await db.select().from(users).where(eq(users.referredByProviderId, String(providerId)));
  }

  async getUsersByIds(ids: string[]): Promise<User[]> {
    if (ids.length === 0) return [];
    return await db.select().from(users).where(inArray(users.id, ids));
  }

  async getProvider(id: number): Promise<Provider | undefined> {
    const [provider] = await db.select().from(providers).where(eq(providers.id, id));
    return provider;
  }

  async getProviderByUserId(userId: string): Promise<Provider | undefined> {
    const [provider] = await db.select().from(providers).where(eq(providers.userId, userId));
    return provider;
  }

  async getProviderByShopContact(shopContact: string): Promise<Provider | undefined> {
    const [provider] = await db.select().from(providers).where(eq(providers.shopContact, shopContact));
    return provider;
  }

  async setImpersonationToken(token: string, data: { userId: string; role: string; expiresAt: number }): Promise<void> {
    await db.execute(sql`
      INSERT INTO impersonation_tokens (token, user_id, role, expires_at)
      VALUES (${token}, ${data.userId}, ${data.role}, ${new Date(data.expiresAt).toISOString()})
      ON CONFLICT (token) DO UPDATE SET user_id = ${data.userId}, role = ${data.role}, expires_at = ${new Date(data.expiresAt).toISOString()}
    `);
  }

  async getImpersonationToken(token: string): Promise<{ userId: string; role: string; expiresAt: number } | undefined> {
    const result = await db.execute(sql`SELECT user_id, role, expires_at FROM impersonation_tokens WHERE token = ${token}`);
    const row = (result as any).rows?.[0];
    if (!row) return undefined;
    return { userId: row.user_id, role: row.role, expiresAt: new Date(row.expires_at).getTime() };
  }

  async deleteImpersonationToken(token: string): Promise<void> {
    await db.execute(sql`DELETE FROM impersonation_tokens WHERE token = ${token}`);
  }

  async cleanupImpersonationTokens(): Promise<void> {
    await db.execute(sql`DELETE FROM impersonation_tokens WHERE expires_at < NOW()`);
  }

  async getProviders(search?: string): Promise<Provider[]> {
    if (search) {
      // Join with users to search by name/bio
       return await db.select({
         id: providers.id,
         userId: providers.userId,
         ownerName: providers.ownerName,
         shopName: providers.shopName,
         shopAddress: providers.shopAddress,
         shopDistrict: providers.shopDistrict,
         shopCity: providers.shopCity,
         shopPinCode: providers.shopPinCode,
         shopContact: providers.shopContact,
         gstNumber: providers.gstNumber,
         shopPhoto: providers.shopPhoto,
         bio: providers.bio,
         rating: providers.rating,
         isAvailable: providers.isAvailable,
         isVerified: providers.isVerified,
         subscriptionActive: providers.subscriptionActive,
         requestTypes: providers.requestTypes,
         serviceTypes: providers.serviceTypes,
       })
       .from(providers)
       .innerJoin(users, eq(providers.userId, users.id))
       .where(ilike(users.username, `%${search}%`));
    }
    return await db.select().from(providers);
  }

  async getProvidersWithUsers(filters: { search?: string; district?: string; city?: string; requestType?: string; serviceType?: string; page?: number; limit?: number }): Promise<{ data: (Provider & { user: User | null })[]; total: number }> {
    const { search, district, city, requestType, serviceType, page = 1, limit = 20 } = filters;
    const conditions = [];
    
    if (search) {
      conditions.push(ilike(users.username, `%${search}%`));
    }
    
    if (district) {
      conditions.push(ilike(providers.shopDistrict, district));
    }
    
    if (city) {
      conditions.push(ilike(providers.shopCity, city));
    }
    
    if (requestType) {
      conditions.push(sql`${providers.requestTypes} @> ARRAY[${requestType}]::text[]`);
    }
    
    if (serviceType) {
      conditions.push(sql`${providers.serviceTypes} @> ARRAY[${serviceType}]::text[]`);
    }
    
    const offset = (page - 1) * limit;
    
    let baseQuery = db
      .select({
        provider: providers,
        user: users,
      })
      .from(providers)
      .leftJoin(users, eq(providers.userId, users.id));
    
    let countQuery = db
      .select({ count: sql<number>`count(*)::int` })
      .from(providers)
      .leftJoin(users, eq(providers.userId, users.id));
    
    let results;
    let totalResult;
    
    if (conditions.length > 0) {
      results = await baseQuery.where(and(...conditions)).limit(limit).offset(offset);
      totalResult = await countQuery.where(and(...conditions));
    } else {
      results = await baseQuery.limit(limit).offset(offset);
      totalResult = await countQuery;
    }
    
    const total = totalResult[0]?.count || 0;
    
    return {
      data: results.map(row => ({
        ...row.provider,
        user: row.user,
      })),
      total,
    };
  }

  async getPartnersWithFilters(filters: { search?: string; district?: string; city?: string; status?: string; page?: number; limit?: number }): Promise<{ data: Provider[]; total: number }> {
    const { search, district, city, status, page = 1, limit = 20 } = filters;
    const conditions = [];
    
    if (search) {
      conditions.push(
        or(
          ilike(providers.shopName, `%${search}%`),
          ilike(providers.ownerName, `%${search}%`),
          ilike(providers.shopContact, `%${search}%`)
        )
      );
    }
    
    if (district) {
      conditions.push(ilike(providers.shopDistrict, district));
    }
    
    if (city) {
      conditions.push(ilike(providers.shopCity, city));
    }
    
    if (status === "verified") {
      conditions.push(eq(providers.isVerified, true));
    } else if (status === "pending") {
      conditions.push(eq(providers.isVerified, false));
    } else if (status === "active") {
      conditions.push(sql`${providers.isAvailable} IS NOT FALSE`);
    } else if (status === "inactive") {
      conditions.push(eq(providers.isAvailable, false));
    }
    
    const offset = (page - 1) * limit;
    
    const selectFields = {
      id: providers.id,
      userId: providers.userId,
      ownerName: providers.ownerName,
      shopName: providers.shopName,
      shopAddress: providers.shopAddress,
      shopDistrict: providers.shopDistrict,
      shopCity: providers.shopCity,
      shopPinCode: providers.shopPinCode,
      shopContact: providers.shopContact,
      gstNumber: providers.gstNumber,
      bio: providers.bio,
      rating: providers.rating,
      isAvailable: providers.isAvailable,
      isVerified: providers.isVerified,
      subscriptionActive: providers.subscriptionActive,
      requestTypes: providers.requestTypes,
      serviceTypes: providers.serviceTypes,
    };
    
    let results;
    let totalResult;
    
    if (conditions.length > 0) {
      results = await db.select(selectFields).from(providers).where(and(...conditions)).limit(limit).offset(offset);
      totalResult = await db.select({ count: sql<number>`count(*)::int` }).from(providers).where(and(...conditions));
    } else {
      results = await db.select(selectFields).from(providers).limit(limit).offset(offset);
      totalResult = await db.select({ count: sql<number>`count(*)::int` }).from(providers);
    }
    
    const total = totalResult[0]?.count || 0;
    
    return { data: results as Provider[], total };
  }

  async createProvider(provider: InsertProvider): Promise<Provider> {
    const [newProvider] = await db.insert(providers).values(provider).returning();
    return newProvider;
  }

  async updateProvider(id: number, updates: Partial<InsertProvider>): Promise<Provider> {
    const [updated] = await db.update(providers).set(updates).where(eq(providers.id, id)).returning();
    return updated;
  }

  async deleteProvider(id: number): Promise<void> {
    const providerLeads = await db.select({ id: leads.id }).from(leads).where(eq(leads.providerId, id));
    const leadIds = providerLeads.map(l => l.id);
    if (leadIds.length > 0) {
      await db.delete(leadActivities).where(inArray(leadActivities.leadId, leadIds));
      await db.delete(quotationItems).where(
        inArray(quotationItems.quotationId,
          db.select({ id: quotations.id }).from(quotations).where(inArray(quotations.leadId, leadIds))
        )
      );
      await db.delete(quotations).where(inArray(quotations.leadId, leadIds));
    }
    await db.delete(leads).where(eq(leads.providerId, id));
    await db.delete(leads).where(eq(leads.previousProviderId, id));
    await db.delete(services).where(eq(services.providerId, id));
    await db.delete(providerReviews).where(eq(providerReviews.providerId, id));
    const providerConvos = await db.select({ id: conversations.id }).from(conversations).where(eq(conversations.providerId, id));
    const convoIds = providerConvos.map(c => c.id);
    if (convoIds.length > 0) {
      await db.delete(messages).where(inArray(messages.conversationId, convoIds));
    }
    await db.delete(conversations).where(eq(conversations.providerId, id));
    await db.delete(partnerSubscriptions).where(eq(partnerSubscriptions.providerId, id));
    const providerNvrs = await db.select({ id: nvrs.id }).from(nvrs).where(eq(nvrs.providerId, id));
    const nvrIds = providerNvrs.map(n => n.id);
    if (nvrIds.length > 0) {
      await db.delete(nvrIssues).where(inArray(nvrIssues.nvrId, nvrIds));
    }
    await db.delete(nvrs).where(eq(nvrs.providerId, id));
    await db.delete(labourers).where(eq(labourers.providerId, id));
    await db.delete(bills).where(eq(bills.providerId, id));
    const providerWallets = await db.select({ id: wallets.id }).from(wallets).where(eq(wallets.providerId, id));
    const walletIds = providerWallets.map(w => w.id);
    if (walletIds.length > 0) {
      await db.delete(walletTransactions).where(inArray(walletTransactions.walletId, walletIds));
      await db.delete(payoutRequests).where(inArray(payoutRequests.walletId, walletIds));
    }
    await db.delete(wallets).where(eq(wallets.providerId, id));
    await db.delete(supportTickets).where(eq(supportTickets.providerId, id));
    await db.delete(providers).where(eq(providers.id, id));
  }

  async canDeleteProvider(id: number): Promise<{ canDelete: boolean; reason?: string }> {
    const activeLeads = await db.select({ count: sql<number>`count(*)::int` })
      .from(leads)
      .where(and(
        eq(leads.providerId, id),
        notInArray(leads.status, ["closed", "cancelled"])
      ));
    if (activeLeads[0]?.count > 0) {
      return { canDelete: false, reason: `Partner has ${activeLeads[0].count} active lead(s). Close or cancel them first.` };
    }
    return { canDelete: true };
  }

  async getServices(providerId?: number, category?: string): Promise<Service[]> {
    const conditions = [];
    if (providerId) conditions.push(eq(services.providerId, providerId));
    if (category) conditions.push(eq(services.category, category));

    if (conditions.length > 0) {
      return await db.select().from(services).where(and(...conditions));
    }
    return await db.select().from(services);
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  async getLeads(role?: string, userId?: string): Promise<Lead[]> {
    if (role === 'customer' && userId) {
      return await db.select().from(leads).where(eq(leads.customerId, userId)).orderBy(desc(leads.createdAt));
    }
    if (role === 'provider' && userId) {
      // Get provider profile first
      const provider = await this.getProviderByUserId(userId);
      if (!provider) return [];
      return await db.select().from(leads).where(eq(leads.providerId, provider.id)).orderBy(desc(leads.createdAt));
    }
    // Admin sees all
    return await db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async getLead(id: number): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }

  async createLead(lead: InsertLead): Promise<Lead> {
    const [newLead] = await db.insert(leads).values(lead).returning();
    return newLead;
  }

  async updateLead(id: number, updates: Partial<Lead>): Promise<Lead> {
    const [updated] = await db.update(leads).set(updates).where(eq(leads.id, id)).returning();
    return updated;
  }

  async deleteLead(id: number): Promise<void> {
    await db.delete(leadActivities).where(eq(leadActivities.leadId, id));
    const leadQuotations = await db.select({ id: quotations.id }).from(quotations).where(eq(quotations.leadId, id));
    const quotationIds = leadQuotations.map(q => q.id);
    if (quotationIds.length > 0) {
      await db.delete(quotationItems).where(inArray(quotationItems.quotationId, quotationIds));
    }
    await db.delete(quotations).where(eq(quotations.leadId, id));
    await db.delete(leads).where(eq(leads.id, id));
  }

  async createLeadFromCall(customerId: string, providerId: number, description: string): Promise<Lead> {
    const [newLead] = await db.insert(leads).values({
      customerId,
      providerId,
      description,
      status: "assigned",
      source: "call",
      assignedAt: new Date(),
    }).returning();
    return newLead;
  }

  async createLeadFromAdmin(data: {
    customerId: string;
    description: string;
    priority: string;
    source: string;
    providerId?: number;
  }): Promise<Lead> {
    const [newLead] = await db.insert(leads).values({
      customerId: data.customerId,
      description: data.description,
      priority: data.priority,
      source: data.source,
      status: data.providerId ? "assigned" : "new",
      providerId: data.providerId,
      assignedAt: data.providerId ? new Date() : undefined,
    }).returning();
    return newLead;
  }

  async getLeadsWithDetails(): Promise<(Lead & { customerName?: string; customerPhone?: string; customerCity?: string; customerDistrict?: string; providerName?: string; providerPhone?: string })[]> {
    const allLeads = await db.select().from(leads).orderBy(desc(leads.createdAt));
    
    const result = await Promise.all(allLeads.map(async (lead) => {
      let customerName: string | undefined;
      let customerPhone: string | undefined;
      let customerCity: string | undefined;
      let customerDistrict: string | undefined;
      let providerName: string | undefined;
      let providerPhone: string | undefined;

      if (lead.customerId) {
        const customer = await this.getUser(lead.customerId);
        if (customer) {
          customerName = customer.fullName || customer.username || undefined;
          customerPhone = customer.phoneNumber || undefined;
          customerCity = customer.city || undefined;
          customerDistrict = customer.district || undefined;
        }
      }

      if (lead.providerId) {
        const [provider] = await db.select().from(providers).where(eq(providers.id, lead.providerId));
        if (provider) {
          providerName = provider.shopName || undefined;
          providerPhone = provider.shopContact || undefined;
        }
      }

      return {
        ...lead,
        customerName,
        customerPhone,
        customerCity,
        customerDistrict,
        providerName,
        providerPhone,
      };
    }));

    return result;
  }

  async getLeadActivities(leadId: number): Promise<(LeadActivity & { userName?: string })[]> {
    const activities = await db.select().from(leadActivities).where(eq(leadActivities.leadId, leadId)).orderBy(desc(leadActivities.createdAt));
    
    const result = await Promise.all(activities.map(async (activity) => {
      let userName: string | undefined;
      if (activity.userId) {
        const user = await this.getUser(activity.userId);
        userName = user?.fullName || user?.username || undefined;
      }
      return { ...activity, userName };
    }));
    
    return result;
  }

  async createLeadActivity(activity: InsertLeadActivity): Promise<LeadActivity> {
    const [newActivity] = await db.insert(leadActivities).values(activity).returning();
    return newActivity;
  }

  async getProviderReviews(providerId: number): Promise<(ProviderReview & { customerName: string })[]> {
    const reviews = await db
      .select({
        id: providerReviews.id,
        providerId: providerReviews.providerId,
        customerId: providerReviews.customerId,
        rating: providerReviews.rating,
        comment: providerReviews.comment,
        createdAt: providerReviews.createdAt,
        customerName: users.fullName,
      })
      .from(providerReviews)
      .leftJoin(users, eq(providerReviews.customerId, users.id))
      .where(eq(providerReviews.providerId, providerId))
      .orderBy(desc(providerReviews.createdAt));
    return reviews.map(r => ({ ...r, customerName: r.customerName || "Anonymous" }));
  }

  async createReview(review: InsertReview): Promise<ProviderReview> {
    const [newReview] = await db.insert(providerReviews).values(review).returning();
    
    // Update provider's average rating
    const avgResult = await db
      .select({ avgRating: avg(providerReviews.rating) })
      .from(providerReviews)
      .where(eq(providerReviews.providerId, review.providerId));
    
    const avgRating = avgResult[0]?.avgRating || "0";
    await db.update(providers).set({ rating: avgRating }).where(eq(providers.id, review.providerId));
    
    return newReview;
  }

  async getProviderAverageRating(providerId: number): Promise<number> {
    const result = await db
      .select({ avgRating: avg(providerReviews.rating) })
      .from(providerReviews)
      .where(eq(providerReviews.providerId, providerId));
    return Number(result[0]?.avgRating) || 0;
  }

  async getProducts(): Promise<Product[]> {
    return await db.select().from(products);
  }

  async getProductsPaginated(page: number = 1, limit: number = 12, search?: string, category?: string): Promise<{ products: Product[]; total: number; page: number; limit: number; totalPages: number }> {
    const offset = (page - 1) * limit;
    
    let query = db.select().from(products);
    let countQuery = db.select({ count: count() }).from(products);
    
    const conditions = [];
    if (search) {
      conditions.push(or(
        ilike(products.name, `%${search}%`),
        ilike(products.brand, `%${search}%`),
        ilike(products.description, `%${search}%`)
      ));
    }
    if (category) {
      conditions.push(eq(products.category, category));
    }
    
    if (conditions.length > 0) {
      const whereCondition = conditions.length === 1 ? conditions[0] : and(...conditions);
      query = query.where(whereCondition!) as typeof query;
      countQuery = countQuery.where(whereCondition!) as typeof countQuery;
    }
    
    const [{ count: totalCount }] = await countQuery;
    const productsList = await query.limit(limit).offset(offset);
    
    const total = Number(totalCount);
    const totalPages = Math.ceil(total / limit);
    
    return { products: productsList, total, page, limit, totalPages };
  }

  async createProduct(product: { name: string; customerPrice: number; partnerPrice: number; description?: string | null; brand?: string | null; category?: string | null; imageUrl?: string | null; inStock?: boolean }): Promise<Product> {
    const [newProduct] = await db.insert(products).values({
      name: product.name,
      description: product.description ?? null,
      brand: product.brand ?? null,
      category: product.category ?? null,
      customerPrice: String(product.customerPrice),
      partnerPrice: String(product.partnerPrice),
      imageUrl: product.imageUrl ?? null,
      inStock: product.inStock ?? true,
    }).returning();
    return newProduct;
  }

  async updateProduct(id: number, updates: { name?: string; customerPrice?: number; partnerPrice?: number; description?: string | null; brand?: string | null; category?: string | null; imageUrl?: string | null; inStock?: boolean }): Promise<Product> {
    const updateData: Record<string, unknown> = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.brand !== undefined) updateData.brand = updates.brand;
    if (updates.category !== undefined) updateData.category = updates.category;
    if (updates.customerPrice !== undefined) updateData.customerPrice = String(updates.customerPrice);
    if (updates.partnerPrice !== undefined) updateData.partnerPrice = String(updates.partnerPrice);
    if (updates.imageUrl !== undefined) updateData.imageUrl = updates.imageUrl;
    if (updates.inStock !== undefined) updateData.inStock = updates.inStock;

    const [updated] = await db.update(products).set(updateData).where(eq(products.id, id)).returning();
    return updated;
  }

  async deleteProduct(id: number): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async createOrder(userId: string, items: { productId: number, quantity: number }[], isPartner: boolean = true): Promise<Order> {
    let total = 0;
    for (const item of items) {
       const [prod] = await db.select().from(products).where(eq(products.id, item.productId));
       if (prod) {
         const price = isPartner ? Number(prod.partnerPrice) : Number(prod.customerPrice);
         total += price * item.quantity;
       }
    }

    const [order] = await db.insert(orders).values({
      userId,
      status: "completed",
      total: String(total)
    }).returning();

    for (const item of items) {
      await db.insert(orderItems).values({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity
      });
    }

    return order;
  }

  async getOrCreateConversation(customerId: string, providerId: number): Promise<Conversation> {
    const [existing] = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.customerId, customerId),
          eq(conversations.providerId, providerId)
        )
      );
    
    if (existing) {
      return existing;
    }
    
    const [newConversation] = await db
      .insert(conversations)
      .values({ customerId, providerId })
      .returning();
    
    return newConversation;
  }

  async getConversation(id: number): Promise<Conversation | undefined> {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id));
    return conversation;
  }

  async getConversationMessages(conversationId: number): Promise<(Message & { senderName: string })[]> {
    const result = await db
      .select({
        id: messages.id,
        conversationId: messages.conversationId,
        senderId: messages.senderId,
        content: messages.content,
        isRead: messages.isRead,
        createdAt: messages.createdAt,
        senderName: users.fullName,
      })
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
    
    return result.map(m => ({ ...m, senderName: m.senderName || "Unknown" }));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    
    await db
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, message.conversationId));
    
    return newMessage;
  }

  async markMessagesAsRead(conversationId: number, userId: string): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.conversationId, conversationId),
          sql`${messages.senderId} != ${userId}`
        )
      );
  }

  async getUserConversations(userId: string): Promise<(Conversation & { lastMessage?: string; unreadCount: number; customerName?: string; providerName?: string })[]> {
    const provider = await this.getProviderByUserId(userId);
    
    let convs: Conversation[];
    if (provider) {
      convs = await db
        .select()
        .from(conversations)
        .where(eq(conversations.providerId, provider.id))
        .orderBy(desc(conversations.updatedAt));
    } else {
      convs = await db
        .select()
        .from(conversations)
        .where(eq(conversations.customerId, userId))
        .orderBy(desc(conversations.updatedAt));
    }
    
    const result = await Promise.all(
      convs.map(async (conv) => {
        const [lastMsg] = await db
          .select({ content: messages.content })
          .from(messages)
          .where(eq(messages.conversationId, conv.id))
          .orderBy(desc(messages.createdAt))
          .limit(1);
        
        const [unreadResult] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(messages)
          .where(
            and(
              eq(messages.conversationId, conv.id),
              eq(messages.isRead, false),
              sql`${messages.senderId} != ${userId}`
            )
          );
        
        const [customer] = await db
          .select({ fullName: users.fullName, firstName: users.firstName })
          .from(users)
          .where(eq(users.id, conv.customerId));
        
        const [providerData] = await db
          .select({ shopName: providers.shopName })
          .from(providers)
          .where(eq(providers.id, conv.providerId));
        
        return {
          ...conv,
          lastMessage: lastMsg?.content,
          unreadCount: unreadResult?.count || 0,
          customerName: customer?.fullName || customer?.firstName || "Customer",
          providerName: providerData?.shopName || "Provider",
        };
      })
    );
    
    return result;
  }

  async getProductCategories(): Promise<ProductCategory[]> {
    return await db.select().from(productCategories).orderBy(productCategories.name);
  }

  async createProductCategory(name: string): Promise<ProductCategory> {
    const [category] = await db.insert(productCategories).values({ name, isActive: true }).returning();
    return category;
  }

  async updateProductCategory(id: number, name: string, isActive: boolean): Promise<ProductCategory> {
    const [updated] = await db.update(productCategories).set({ name, isActive }).where(eq(productCategories.id, id)).returning();
    return updated;
  }

  async deleteProductCategory(id: number): Promise<void> {
    await db.delete(productCategories).where(eq(productCategories.id, id));
  }

  async getProductBrands(): Promise<ProductBrand[]> {
    return await db.select().from(productBrands).orderBy(productBrands.name);
  }

  async createProductBrand(name: string): Promise<ProductBrand> {
    const [brand] = await db.insert(productBrands).values({ name, isActive: true }).returning();
    return brand;
  }

  async updateProductBrand(id: number, name: string, isActive: boolean): Promise<ProductBrand> {
    const [updated] = await db.update(productBrands).set({ name, isActive }).where(eq(productBrands.id, id)).returning();
    return updated;
  }

  async deleteProductBrand(id: number): Promise<void> {
    await db.delete(productBrands).where(eq(productBrands.id, id));
  }

  async getCartItems(userId: string): Promise<(CartItem & { product: Product })[]> {
    const items = await db
      .select({
        id: cartItems.id,
        userId: cartItems.userId,
        productId: cartItems.productId,
        quantity: cartItems.quantity,
        createdAt: cartItems.createdAt,
        product: products,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, userId))
      .orderBy(desc(cartItems.createdAt));
    return items;
  }

  async addToCart(userId: string, productId: number, quantity: number): Promise<CartItem> {
    const [existing] = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)));

    if (existing) {
      const [updated] = await db
        .update(cartItems)
        .set({ quantity: existing.quantity + quantity })
        .where(eq(cartItems.id, existing.id))
        .returning();
      return updated;
    }

    const [item] = await db.insert(cartItems).values({ userId, productId, quantity }).returning();
    return item;
  }

  async updateCartItemQuantity(id: number, quantity: number): Promise<CartItem> {
    const [updated] = await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, id)).returning();
    return updated;
  }

  async removeFromCart(id: number): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrderByCcavenueId(ccavenueOrderId: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.ccavenueOrderId, ccavenueOrderId));
    return order;
  }

  async getOrderWithItems(id: number): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return undefined;

    const items = await db
      .select({
        id: orderItems.id,
        orderId: orderItems.orderId,
        productId: orderItems.productId,
        quantity: orderItems.quantity,
        product: products,
      })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, id));

    return { ...order, items };
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async createOrderFromCart(
    userId: string,
    userType: string,
    billingInfo: { name: string; email: string; phone: string; address?: string; city?: string; state?: string; zip?: string }
  ): Promise<Order> {
    const cartData = await this.getCartItems(userId);
    if (cartData.length === 0) {
      throw new Error("Cart is empty");
    }

    const isPartner = userType === "provider";
    let total = 0;
    for (const item of cartData) {
      const price = isPartner ? Number(item.product.partnerPrice) : Number(item.product.customerPrice);
      total += price * item.quantity;
    }

    const ccavenueOrderId = `ORD${Date.now()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const [order] = await db
      .insert(orders)
      .values({
        userId,
        status: "pending",
        total: String(total),
        userType,
        paymentStatus: "pending",
        ccavenueOrderId,
        billingName: billingInfo.name,
        billingEmail: billingInfo.email,
        billingPhone: billingInfo.phone,
        billingAddress: billingInfo.address || null,
        billingCity: billingInfo.city || null,
        billingState: billingInfo.state || null,
        billingZip: billingInfo.zip || null,
      })
      .returning();

    for (const item of cartData) {
      await db.insert(orderItems).values({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
      });
    }

    await this.clearCart(userId);

    return order;
  }

  async updateOrderPayment(
    orderId: number,
    updates: { status?: string; paymentStatus?: string; paymentMethod?: string; ccavenueOrderId?: string; ccavenueTrackingId?: string; ccavenueBankRefNo?: string }
  ): Promise<Order> {
    const updateData: Record<string, unknown> = {};
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.paymentStatus !== undefined) updateData.paymentStatus = updates.paymentStatus;
    if (updates.paymentMethod !== undefined) updateData.paymentMethod = updates.paymentMethod;
    if (updates.ccavenueOrderId !== undefined) updateData.ccavenueOrderId = updates.ccavenueOrderId;
    if (updates.ccavenueTrackingId !== undefined) updateData.ccavenueTrackingId = updates.ccavenueTrackingId;
    if (updates.ccavenueBankRefNo !== undefined) updateData.ccavenueBankRefNo = updates.ccavenueBankRefNo;

    const [updated] = await db.update(orders).set(updateData).where(eq(orders.id, orderId)).returning();
    return updated;
  }

  async getUserOrdersWithItems(userId: string): Promise<(Order & { items: (OrderItem & { product: Product })[] })[]> {
    const userOrders = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
    
    const result = await Promise.all(
      userOrders.map(async (order) => {
        const items = await db
          .select({
            id: orderItems.id,
            orderId: orderItems.orderId,
            productId: orderItems.productId,
            quantity: orderItems.quantity,
            product: products,
          })
          .from(orderItems)
          .innerJoin(products, eq(orderItems.productId, products.id))
          .where(eq(orderItems.orderId, order.id));
        return { ...order, items };
      })
    );
    
    return result;
  }

  async getAllOrders(): Promise<(Order & { items: (OrderItem & { product: Product })[] })[]> {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    
    const result = await Promise.all(
      allOrders.map(async (order) => {
        const items = await db
          .select({
            id: orderItems.id,
            orderId: orderItems.orderId,
            productId: orderItems.productId,
            quantity: orderItems.quantity,
            product: products,
          })
          .from(orderItems)
          .innerJoin(products, eq(orderItems.productId, products.id))
          .where(eq(orderItems.orderId, order.id));
        return { ...order, items };
      })
    );
    
    return result;
  }

  async updateOrderStatus(orderId: number, status: string): Promise<Order> {
    const [updated] = await db.update(orders).set({ status }).where(eq(orders.id, orderId)).returning();
    return updated;
  }

  // Subscription Plans
  async getSubscriptionPlans(activeOnly: boolean = false): Promise<SubscriptionPlan[]> {
    if (activeOnly) {
      return await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true)).orderBy(subscriptionPlans.priceInr);
    }
    return await db.select().from(subscriptionPlans).orderBy(subscriptionPlans.priceInr);
  }

  async getSubscriptionPlan(id: number): Promise<SubscriptionPlan | undefined> {
    const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, id));
    return plan;
  }

  async createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan> {
    const [newPlan] = await db.insert(subscriptionPlans).values(plan).returning();
    return newPlan;
  }

  async updateSubscriptionPlan(id: number, updates: Partial<InsertSubscriptionPlan>): Promise<SubscriptionPlan> {
    const [updated] = await db.update(subscriptionPlans).set(updates).where(eq(subscriptionPlans.id, id)).returning();
    return updated;
  }

  async deleteSubscriptionPlan(id: number): Promise<void> {
    await db.update(subscriptionPlans).set({ isActive: false }).where(eq(subscriptionPlans.id, id));
  }

  // Partner Subscriptions
  async getPartnerSubscription(id: number): Promise<PartnerSubscription | undefined> {
    const [sub] = await db.select().from(partnerSubscriptions).where(eq(partnerSubscriptions.id, id));
    return sub;
  }

  async getActiveSubscriptionForProvider(providerId: number): Promise<(PartnerSubscription & { plan: SubscriptionPlan }) | undefined> {
    const now = new Date();
    const [sub] = await db
      .select({
        id: partnerSubscriptions.id,
        providerId: partnerSubscriptions.providerId,
        planId: partnerSubscriptions.planId,
        startDate: partnerSubscriptions.startDate,
        endDate: partnerSubscriptions.endDate,
        status: partnerSubscriptions.status,
        autoRenew: partnerSubscriptions.autoRenew,
        paymentReference: partnerSubscriptions.paymentReference,
        cancelledAt: partnerSubscriptions.cancelledAt,
        cancellationReason: partnerSubscriptions.cancellationReason,
        createdAt: partnerSubscriptions.createdAt,
        plan: subscriptionPlans,
      })
      .from(partnerSubscriptions)
      .innerJoin(subscriptionPlans, eq(partnerSubscriptions.planId, subscriptionPlans.id))
      .where(
        and(
          eq(partnerSubscriptions.providerId, providerId),
          eq(partnerSubscriptions.status, "active"),
          sql`${partnerSubscriptions.endDate} > ${now}`
        )
      )
      .orderBy(desc(partnerSubscriptions.endDate))
      .limit(1);
    return sub;
  }

  async getProviderSubscriptions(providerId: number): Promise<(PartnerSubscription & { plan: SubscriptionPlan })[]> {
    const subs = await db
      .select({
        id: partnerSubscriptions.id,
        providerId: partnerSubscriptions.providerId,
        planId: partnerSubscriptions.planId,
        startDate: partnerSubscriptions.startDate,
        endDate: partnerSubscriptions.endDate,
        status: partnerSubscriptions.status,
        autoRenew: partnerSubscriptions.autoRenew,
        paymentReference: partnerSubscriptions.paymentReference,
        cancelledAt: partnerSubscriptions.cancelledAt,
        cancellationReason: partnerSubscriptions.cancellationReason,
        createdAt: partnerSubscriptions.createdAt,
        plan: subscriptionPlans,
      })
      .from(partnerSubscriptions)
      .innerJoin(subscriptionPlans, eq(partnerSubscriptions.planId, subscriptionPlans.id))
      .where(eq(partnerSubscriptions.providerId, providerId))
      .orderBy(desc(partnerSubscriptions.createdAt));
    return subs;
  }

  async getAllPartnerSubscriptions(): Promise<(PartnerSubscription & { plan: SubscriptionPlan; providerName: string })[]> {
    const subs = await db
      .select({
        id: partnerSubscriptions.id,
        providerId: partnerSubscriptions.providerId,
        planId: partnerSubscriptions.planId,
        startDate: partnerSubscriptions.startDate,
        endDate: partnerSubscriptions.endDate,
        status: partnerSubscriptions.status,
        autoRenew: partnerSubscriptions.autoRenew,
        paymentReference: partnerSubscriptions.paymentReference,
        cancelledAt: partnerSubscriptions.cancelledAt,
        cancellationReason: partnerSubscriptions.cancellationReason,
        createdAt: partnerSubscriptions.createdAt,
        plan: subscriptionPlans,
        providerName: providers.shopName,
      })
      .from(partnerSubscriptions)
      .innerJoin(subscriptionPlans, eq(partnerSubscriptions.planId, subscriptionPlans.id))
      .innerJoin(providers, eq(partnerSubscriptions.providerId, providers.id))
      .orderBy(desc(partnerSubscriptions.createdAt));
    return subs.map(s => ({ ...s, providerName: s.providerName || "Unknown" }));
  }

  async createPartnerSubscription(subscription: InsertPartnerSubscription): Promise<PartnerSubscription> {
    const [newSub] = await db.insert(partnerSubscriptions).values(subscription).returning();
    
    // Update provider's subscriptionActive flag
    await db.update(providers).set({ subscriptionActive: true }).where(eq(providers.id, subscription.providerId));
    
    return newSub;
  }

  async updatePartnerSubscription(id: number, updates: Partial<PartnerSubscription>): Promise<PartnerSubscription> {
    const [updated] = await db.update(partnerSubscriptions).set(updates).where(eq(partnerSubscriptions.id, id)).returning();
    return updated;
  }

  async cancelPartnerSubscription(id: number, reason: string): Promise<PartnerSubscription> {
    const [updated] = await db
      .update(partnerSubscriptions)
      .set({
        status: "cancelled",
        cancelledAt: new Date(),
        cancellationReason: reason,
      })
      .where(eq(partnerSubscriptions.id, id))
      .returning();
    
    // Check if provider has any other active subscriptions
    const otherActive = await this.getActiveSubscriptionForProvider(updated.providerId);
    if (!otherActive) {
      await db.update(providers).set({ subscriptionActive: false }).where(eq(providers.id, updated.providerId));
    }
    
    return updated;
  }

  // NVR Management
  async getNvrs(): Promise<(Nvr & { customerName: string; customerPhone: string; providerName: string })[]> {
    const results = await db
      .select({
        id: nvrs.id,
        serialNumber: nvrs.serialNumber,
        brand: nvrs.brand,
        model: nvrs.model,
        customerId: nvrs.customerId,
        providerId: nvrs.providerId,
        installedAt: nvrs.installedAt,
        notes: nvrs.notes,
        createdAt: nvrs.createdAt,
        updatedAt: nvrs.updatedAt,
        customerFullName: users.fullName,
        customerFirstName: users.firstName,
        customerUsername: users.username,
        customerPhone: users.phoneNumber,
        providerName: providers.shopName,
      })
      .from(nvrs)
      .innerJoin(users, eq(nvrs.customerId, users.id))
      .innerJoin(providers, eq(nvrs.providerId, providers.id))
      .orderBy(desc(nvrs.createdAt));
    
    return results.map(r => ({
      ...r,
      customerName: r.customerFullName || r.customerFirstName || r.customerUsername || "Unknown",
      customerPhone: r.customerPhone || "",
      providerName: r.providerName || "Unknown",
    }));
  }

  async getNvrsByProvider(providerId: number): Promise<(Nvr & { customerName: string; customerPhone: string })[]> {
    const results = await db
      .select({
        id: nvrs.id,
        serialNumber: nvrs.serialNumber,
        brand: nvrs.brand,
        model: nvrs.model,
        customerId: nvrs.customerId,
        providerId: nvrs.providerId,
        installedAt: nvrs.installedAt,
        notes: nvrs.notes,
        createdAt: nvrs.createdAt,
        updatedAt: nvrs.updatedAt,
        customerFullName: users.fullName,
        customerFirstName: users.firstName,
        customerUsername: users.username,
        customerPhone: users.phoneNumber,
      })
      .from(nvrs)
      .innerJoin(users, eq(nvrs.customerId, users.id))
      .where(eq(nvrs.providerId, providerId))
      .orderBy(desc(nvrs.createdAt));
    
    return results.map(r => ({
      ...r,
      customerName: r.customerFullName || r.customerFirstName || r.customerUsername || "Unknown",
      customerPhone: r.customerPhone || "",
    }));
  }

  async getNvrsByCustomer(customerId: string): Promise<(Nvr & { providerName: string; providerPhone: string })[]> {
    const results = await db
      .select({
        id: nvrs.id,
        serialNumber: nvrs.serialNumber,
        brand: nvrs.brand,
        model: nvrs.model,
        customerId: nvrs.customerId,
        providerId: nvrs.providerId,
        installedAt: nvrs.installedAt,
        notes: nvrs.notes,
        createdAt: nvrs.createdAt,
        updatedAt: nvrs.updatedAt,
        providerName: providers.shopName,
        providerPhone: providers.shopContact,
      })
      .from(nvrs)
      .innerJoin(providers, eq(nvrs.providerId, providers.id))
      .where(eq(nvrs.customerId, customerId))
      .orderBy(desc(nvrs.createdAt));
    
    return results.map(r => ({
      ...r,
      providerName: r.providerName || "Unknown",
      providerPhone: r.providerPhone || "",
    }));
  }

  async getNvr(id: number): Promise<Nvr | undefined> {
    const [nvr] = await db.select().from(nvrs).where(eq(nvrs.id, id));
    return nvr;
  }

  async createNvr(nvr: InsertNvr): Promise<Nvr> {
    const [newNvr] = await db.insert(nvrs).values(nvr).returning();
    return newNvr;
  }

  async updateNvr(id: number, updates: Partial<Nvr>): Promise<Nvr> {
    const [updated] = await db
      .update(nvrs)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(nvrs.id, id))
      .returning();
    return updated;
  }

  async deleteNvr(id: number): Promise<void> {
    await db.delete(nvrs).where(eq(nvrs.id, id));
  }

  async getNvrBySerialNumber(serialNumber: string): Promise<Nvr | undefined> {
    const normalized = serialNumber.trim().toUpperCase();
    const allNvrs = await db.select().from(nvrs);
    return allNvrs.find(n => n.serialNumber.trim().toUpperCase() === normalized);
  }

  async getNvrByName(name: string): Promise<Nvr | undefined> {
    const normalized = name.trim().toLowerCase().replace(/[.,;:]+$/, '');
    const allNvrs = await db.select().from(nvrs);
    // Try exact match first
    let match = allNvrs.find(n => n.model?.trim().toLowerCase() === normalized);
    if (match) return match;
    // Try partial match - name contains model or model contains name
    match = allNvrs.find(n => {
      const model = n.model?.trim().toLowerCase();
      if (!model) return false;
      return normalized.includes(model) || model.includes(normalized);
    });
    return match;
  }

  async findNvrBySerialOrName(serial: string | null, name: string | null): Promise<Nvr | undefined> {
    // Normalize inputs - treat empty/whitespace-only as null
    const normalizedSerial = serial?.trim().replace(/[.,;:]+$/, '').trim() || null;
    const normalizedName = name?.trim().replace(/[.,;:]+$/, '').trim() || null;
    
    console.log(`[NVR Match] Looking for serial="${normalizedSerial}", name="${normalizedName}"`);
    
    const nvrBySerial = normalizedSerial && normalizedSerial.length >= 3 
      ? await this.getNvrBySerialNumber(normalizedSerial) 
      : undefined;
    const nvrByName = normalizedName && normalizedName.length >= 3 
      ? await this.getNvrByName(normalizedName) 
      : undefined;

    console.log(`[NVR Match] Found by serial: ${nvrBySerial?.id || 'none'}, by name: ${nvrByName?.id || 'none'}`);

    if (nvrBySerial && nvrByName) {
      if (nvrBySerial.id === nvrByName.id) {
        return nvrBySerial;
      }
      console.log(`[NVR Match] Serial and name point to different NVRs - returning undefined (unmatched)`);
      return undefined;
    }

    return nvrBySerial || nvrByName;
  }

  // NVR Issues
  async getNvrIssuesPaginated(filters?: { status?: string; severity?: string; providerId?: number; customerId?: string; fromDate?: string; toDate?: string; search?: string; page?: number; limit?: number }): Promise<{ data: (NvrIssue & { nvrSerial?: string; customerName?: string; providerName?: string })[]; total: number; page: number; limit: number; totalPages: number; statusCounts: { open: number; resolved: number; unmatched: number } }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const offset = (page - 1) * limit;

    const conditions = [];
    if (filters?.status) conditions.push(eq(nvrIssues.status, filters.status));
    if (filters?.severity) conditions.push(eq(nvrIssues.severity, filters.severity));
    if (filters?.providerId) conditions.push(eq(nvrIssues.providerId, filters.providerId));
    if (filters?.customerId) conditions.push(eq(nvrIssues.customerId, filters.customerId));
    if (filters?.fromDate) {
      conditions.push(gte(nvrIssues.reportedAt, new Date(filters.fromDate)));
    }
    if (filters?.toDate) {
      conditions.push(lte(nvrIssues.reportedAt, new Date(filters.toDate + 'T23:59:59')));
    }
    if (filters?.search) {
      const searchPattern = `%${filters.search}%`;
      conditions.push(
        or(
          ilike(nvrIssues.summary, searchPattern),
          ilike(nvrIssues.serialNumber, searchPattern),
          ilike(nvrIssues.incidentType, searchPattern)
        )
      );
    }

    const baseCountQuery = conditions.length > 0 
      ? db.select({ count: sql<number>`count(*)` }).from(nvrIssues).where(and(...conditions))
      : db.select({ count: sql<number>`count(*)` }).from(nvrIssues);
    
    const countResult = await baseCountQuery;
    const total = Number(countResult[0]?.count || 0);

    const baseQuery = conditions.length > 0 
      ? db.select().from(nvrIssues).where(and(...conditions))
      : db.select().from(nvrIssues);

    const issues = await baseQuery
      .orderBy(desc(nvrIssues.reportedAt))
      .limit(limit)
      .offset(offset);

    const enrichedIssues = await Promise.all(issues.map(async (issue) => {
      let nvrSerial: string | undefined;
      let customerName: string | undefined;
      let providerName: string | undefined;

      if (issue.nvrId) {
        const nvr = await this.getNvr(issue.nvrId);
        nvrSerial = nvr?.serialNumber;
      } else if (issue.serialNumber) {
        nvrSerial = issue.serialNumber;
      }

      if (issue.customerId) {
        const customer = await this.getUser(issue.customerId);
        customerName = customer?.fullName || customer?.username || undefined;
      }

      if (issue.providerId) {
        const provider = await this.getProvider(issue.providerId);
        providerName = provider?.shopName || undefined;
      }

      return { ...issue, nvrSerial, customerName, providerName };
    }));

    const dateConditions: ReturnType<typeof gte>[] = [];
    if (filters?.fromDate) {
      dateConditions.push(gte(nvrIssues.reportedAt, new Date(filters.fromDate)));
    }
    if (filters?.toDate) {
      dateConditions.push(lte(nvrIssues.reportedAt, new Date(filters.toDate + 'T23:59:59')));
    }

    const statusCountsQuery = async (status: string) => {
      const statusConditions = [...dateConditions, eq(nvrIssues.status, status)];
      const result = await db.select({ count: sql<number>`count(*)` }).from(nvrIssues).where(and(...statusConditions));
      return Number(result[0]?.count || 0);
    };

    const [openCount, resolvedCount, unmatchedCount] = await Promise.all([
      dateConditions.length > 0 ? statusCountsQuery("open") : db.select({ count: sql<number>`count(*)` }).from(nvrIssues).where(eq(nvrIssues.status, "open")).then(r => Number(r[0]?.count || 0)),
      dateConditions.length > 0 ? statusCountsQuery("resolved") : db.select({ count: sql<number>`count(*)` }).from(nvrIssues).where(eq(nvrIssues.status, "resolved")).then(r => Number(r[0]?.count || 0)),
      dateConditions.length > 0 ? statusCountsQuery("unmatched") : db.select({ count: sql<number>`count(*)` }).from(nvrIssues).where(eq(nvrIssues.status, "unmatched")).then(r => Number(r[0]?.count || 0)),
    ]);

    return {
      data: enrichedIssues,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      statusCounts: {
        open: openCount,
        resolved: resolvedCount,
        unmatched: unmatchedCount,
      },
    };
  }

  async getNvrIssues(filters?: { status?: string; severity?: string; providerId?: number; customerId?: string }): Promise<(NvrIssue & { nvrSerial?: string; customerName?: string; providerName?: string })[]> {
    const conditions = [];
    if (filters?.status) conditions.push(eq(nvrIssues.status, filters.status));
    if (filters?.severity) conditions.push(eq(nvrIssues.severity, filters.severity));
    if (filters?.providerId) conditions.push(eq(nvrIssues.providerId, filters.providerId));
    if (filters?.customerId) conditions.push(eq(nvrIssues.customerId, filters.customerId));

    const baseQuery = conditions.length > 0 
      ? db.select().from(nvrIssues).where(and(...conditions))
      : db.select().from(nvrIssues);
    
    const issues = await baseQuery.orderBy(desc(nvrIssues.createdAt));

    return Promise.all(issues.map(async (issue) => {
      let nvrSerial: string | undefined;
      let customerName: string | undefined;
      let providerName: string | undefined;

      if (issue.nvrId) {
        const nvr = await this.getNvr(issue.nvrId);
        nvrSerial = nvr?.serialNumber;
      } else if (issue.serialNumber) {
        nvrSerial = issue.serialNumber;
      }

      if (issue.customerId) {
        const customer = await this.getUser(issue.customerId);
        customerName = customer?.fullName || customer?.username || undefined;
      }

      if (issue.providerId) {
        const provider = await this.getProvider(issue.providerId);
        providerName = provider?.shopName || undefined;
      }

      return { ...issue, nvrSerial, customerName, providerName };
    }));
  }

  async getNvrIssuesByProvider(providerId: number): Promise<(NvrIssue & { nvrSerial?: string; customerName?: string })[]> {
    const issues = await db.select().from(nvrIssues).where(eq(nvrIssues.providerId, providerId)).orderBy(desc(nvrIssues.createdAt));

    return Promise.all(issues.map(async (issue) => {
      let nvrSerial: string | undefined;
      let customerName: string | undefined;

      if (issue.nvrId) {
        const nvr = await this.getNvr(issue.nvrId);
        nvrSerial = nvr?.serialNumber;
      } else if (issue.serialNumber) {
        nvrSerial = issue.serialNumber;
      }

      if (issue.customerId) {
        const customer = await this.getUser(issue.customerId);
        customerName = customer?.fullName || customer?.username || undefined;
      }

      return { ...issue, nvrSerial, customerName };
    }));
  }

  async getNvrIssuesByCustomer(customerId: string): Promise<(NvrIssue & { nvrSerial?: string; providerName?: string })[]> {
    const issues = await db.select().from(nvrIssues).where(eq(nvrIssues.customerId, customerId)).orderBy(desc(nvrIssues.createdAt));

    return Promise.all(issues.map(async (issue) => {
      let nvrSerial: string | undefined;
      let providerName: string | undefined;

      if (issue.nvrId) {
        const nvr = await this.getNvr(issue.nvrId);
        nvrSerial = nvr?.serialNumber;
      } else if (issue.serialNumber) {
        nvrSerial = issue.serialNumber;
      }

      if (issue.providerId) {
        const provider = await this.getProvider(issue.providerId);
        providerName = provider?.shopName || undefined;
      }

      return { ...issue, nvrSerial, providerName };
    }));
  }

  async getNvrIssue(id: number): Promise<NvrIssue | undefined> {
    const [issue] = await db.select().from(nvrIssues).where(eq(nvrIssues.id, id));
    return issue;
  }

  async getNvrIssueByExternalId(externalMessageId: string): Promise<NvrIssue | undefined> {
    const [issue] = await db.select().from(nvrIssues).where(eq(nvrIssues.externalMessageId, externalMessageId));
    return issue;
  }

  async createNvrIssue(issue: InsertNvrIssue): Promise<NvrIssue> {
    const [newIssue] = await db.insert(nvrIssues).values(issue).returning();
    return newIssue;
  }

  async updateNvrIssue(id: number, updates: Partial<NvrIssue>): Promise<NvrIssue> {
    const [updated] = await db
      .update(nvrIssues)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(nvrIssues.id, id))
      .returning();
    return updated;
  }

  async deleteNvrIssue(id: number): Promise<void> {
    await db.delete(nvrIssues).where(eq(nvrIssues.id, id));
  }

  // Notifications
  async getNotifications(userId: string, unreadOnly: boolean = false): Promise<Notification[]> {
    if (unreadOnly) {
      return db.select().from(notifications)
        .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)))
        .orderBy(desc(notifications.createdAt));
    }
    return db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const [result] = await db
      .select({ count: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return Number(result?.count) || 0;
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async markNotificationAsRead(id: number): Promise<Notification> {
    const [updated] = await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(notifications.id, id))
      .returning();
    return updated;
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(notifications.userId, userId));
  }

  // Push Subscriptions
  async getPushSubscriptions(userId: string): Promise<PushSubscription[]> {
    return db.select().from(pushSubscriptions).where(eq(pushSubscriptions.userId, userId));
  }

  async getAllPushSubscriptionsForUsers(userIds: string[]): Promise<PushSubscription[]> {
    if (userIds.length === 0) return [];
    return db.select().from(pushSubscriptions).where(inArray(pushSubscriptions.userId, userIds));
  }

  async createPushSubscription(subscription: InsertPushSubscription): Promise<PushSubscription> {
    // Delete existing subscription for this endpoint to avoid duplicates
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, subscription.endpoint));
    const [newSubscription] = await db.insert(pushSubscriptions).values(subscription).returning();
    return newSubscription;
  }

  async deletePushSubscription(endpoint: string): Promise<void> {
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint));
  }

  // Quotations
  async getQuotationsByProvider(providerId: number): Promise<(Quotation & { items: QuotationItem[]; providerName: string })[]> {
    const quots = await db
      .select({
        quotation: quotations,
        providerName: providers.shopName,
      })
      .from(quotations)
      .innerJoin(providers, eq(quotations.providerId, providers.id))
      .where(eq(quotations.providerId, providerId))
      .orderBy(desc(quotations.createdAt));
    
    const result = await Promise.all(
      quots.map(async (q) => {
        const items = await db
          .select()
          .from(quotationItems)
          .where(eq(quotationItems.quotationId, q.quotation.id))
          .orderBy(quotationItems.sortOrder);
        return {
          ...q.quotation,
          items,
          providerName: q.providerName || "Unknown",
        };
      })
    );
    return result;
  }

  async getQuotation(id: number): Promise<(Quotation & { items: QuotationItem[]; providerName: string }) | undefined> {
    const [result] = await db
      .select({
        quotation: quotations,
        providerName: providers.shopName,
      })
      .from(quotations)
      .innerJoin(providers, eq(quotations.providerId, providers.id))
      .where(eq(quotations.id, id));
    
    if (!result) return undefined;
    
    const items = await db
      .select()
      .from(quotationItems)
      .where(eq(quotationItems.quotationId, id))
      .orderBy(quotationItems.sortOrder);
    
    return {
      ...result.quotation,
      items,
      providerName: result.providerName || "Unknown",
    };
  }

  async getQuotationByLeadId(leadId: number): Promise<Quotation | undefined> {
    const [result] = await db.select().from(quotations).where(eq(quotations.leadId, leadId)).limit(1);
    return result;
  }

  async getQuotationItems(quotationId: number): Promise<QuotationItem[]> {
    return await db.select().from(quotationItems).where(eq(quotationItems.quotationId, quotationId)).orderBy(quotationItems.sortOrder);
  }

  async createQuotation(quotation: InsertQuotation, items: InsertQuotationItem[]): Promise<Quotation & { items: QuotationItem[] }> {
    const [newQuotation] = await db.insert(quotations).values(quotation).returning();
    
    const createdItems: QuotationItem[] = [];
    for (let i = 0; i < items.length; i++) {
      const [item] = await db
        .insert(quotationItems)
        .values({ ...items[i], quotationId: newQuotation.id, sortOrder: i })
        .returning();
      createdItems.push(item);
    }
    
    return { ...newQuotation, items: createdItems };
  }

  async updateQuotation(id: number, updates: Partial<Quotation>, items?: InsertQuotationItem[]): Promise<Quotation & { items: QuotationItem[] }> {
    const [updated] = await db
      .update(quotations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(quotations.id, id))
      .returning();
    
    if (items !== undefined) {
      await db.delete(quotationItems).where(eq(quotationItems.quotationId, id));
      for (let i = 0; i < items.length; i++) {
        await db
          .insert(quotationItems)
          .values({ ...items[i], quotationId: id, sortOrder: i });
      }
    }
    
    const finalItems = await db
      .select()
      .from(quotationItems)
      .where(eq(quotationItems.quotationId, id))
      .orderBy(quotationItems.sortOrder);
    
    return { ...updated, items: finalItems };
  }

  async deleteQuotation(id: number): Promise<void> {
    await db.delete(quotationItems).where(eq(quotationItems.quotationId, id));
    await db.delete(quotations).where(eq(quotations.id, id));
  }

  async generateQuotationNumber(providerId: number): Promise<string> {
    const [countResult] = await db
      .select({ count: count() })
      .from(quotations)
      .where(eq(quotations.providerId, providerId));
    const num = (Number(countResult?.count) || 0) + 1;
    const year = new Date().getFullYear().toString().slice(-2);
    return `QT${year}${String(providerId).padStart(3, "0")}${String(num).padStart(4, "0")}`;
  }

  // Bills
  async getBills(filters?: { providerId?: number; customerId?: string; leadId?: number; status?: string }): Promise<(Bill & { providerName?: string; customerName?: string; customerPhone?: string })[]> {
    const conditions = [];
    if (filters?.providerId) conditions.push(eq(bills.providerId, filters.providerId));
    if (filters?.customerId) conditions.push(eq(bills.customerId, filters.customerId));
    if (filters?.leadId) conditions.push(eq(bills.leadId, filters.leadId));
    if (filters?.status) conditions.push(eq(bills.status, filters.status));

    const result = await db
      .select({
        bill: bills,
        providerName: providers.shopName,
        customerName: users.firstName,
        customerPhone: users.phoneNumber,
      })
      .from(bills)
      .leftJoin(providers, eq(bills.providerId, providers.id))
      .leftJoin(users, eq(bills.customerId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(bills.createdAt));

    return result.map(r => ({
      ...r.bill,
      providerName: r.providerName || undefined,
      customerName: r.customerName || undefined,
      customerPhone: r.customerPhone || undefined,
    }));
  }

  async getBill(id: number): Promise<(Bill & { providerName?: string; customerName?: string; customerPhone?: string }) | undefined> {
    const [result] = await db
      .select({
        bill: bills,
        providerName: providers.shopName,
        customerName: users.firstName,
        customerPhone: users.phoneNumber,
      })
      .from(bills)
      .leftJoin(providers, eq(bills.providerId, providers.id))
      .leftJoin(users, eq(bills.customerId, users.id))
      .where(eq(bills.id, id));

    if (!result) return undefined;
    return {
      ...result.bill,
      providerName: result.providerName || undefined,
      customerName: result.customerName || undefined,
      customerPhone: result.customerPhone || undefined,
    };
  }

  async getBillByLead(leadId: number): Promise<Bill | undefined> {
    const [bill] = await db.select().from(bills).where(eq(bills.leadId, leadId));
    return bill;
  }

  async createBill(bill: InsertBill): Promise<Bill> {
    const [newBill] = await db.insert(bills).values(bill).returning();
    return newBill;
  }

  async updateBill(id: number, updates: Partial<Bill>): Promise<Bill> {
    const [updated] = await db
      .update(bills)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(bills.id, id))
      .returning();
    return updated;
  }

  // Wallets
  async getWallet(providerId: number): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.providerId, providerId));
    return wallet;
  }

  async getOrCreateWallet(providerId: number): Promise<Wallet> {
    let wallet = await this.getWallet(providerId);
    if (!wallet) {
      const [newWallet] = await db
        .insert(wallets)
        .values({ providerId, balance: "0", pendingBalance: "0", totalEarnings: "0", totalWithdrawn: "0" })
        .returning();
      wallet = newWallet;
    }
    return wallet;
  }

  async updateWallet(providerId: number, updates: Partial<Wallet>): Promise<Wallet> {
    const [updated] = await db
      .update(wallets)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(wallets.providerId, providerId))
      .returning();
    return updated;
  }

  async getWalletTransactions(walletId: number): Promise<WalletTransaction[]> {
    return await db
      .select()
      .from(walletTransactions)
      .where(eq(walletTransactions.walletId, walletId))
      .orderBy(desc(walletTransactions.createdAt));
  }

  async getAllWalletTransactions(): Promise<WalletTransaction[]> {
    return await db
      .select()
      .from(walletTransactions)
      .orderBy(desc(walletTransactions.createdAt));
  }

  async createWalletTransaction(transaction: InsertWalletTransaction): Promise<WalletTransaction> {
    const [newTransaction] = await db.insert(walletTransactions).values(transaction).returning();
    return newTransaction;
  }

  // Payout Requests
  async getPayoutRequests(filters?: { providerId?: number; status?: string }): Promise<(PayoutRequest & { providerName?: string })[]> {
    const conditions = [];
    if (filters?.providerId) conditions.push(eq(payoutRequests.providerId, filters.providerId));
    if (filters?.status) conditions.push(eq(payoutRequests.status, filters.status));

    const result = await db
      .select({
        payout: payoutRequests,
        providerName: providers.shopName,
      })
      .from(payoutRequests)
      .leftJoin(providers, eq(payoutRequests.providerId, providers.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(payoutRequests.createdAt));

    return result.map(r => ({
      ...r.payout,
      providerName: r.providerName || undefined,
    }));
  }

  async getPayoutRequest(id: number): Promise<PayoutRequest | undefined> {
    const [request] = await db.select().from(payoutRequests).where(eq(payoutRequests.id, id));
    return request;
  }

  async createPayoutRequest(request: InsertPayoutRequest): Promise<PayoutRequest> {
    const [newRequest] = await db.insert(payoutRequests).values(request).returning();
    return newRequest;
  }

  async updatePayoutRequest(id: number, updates: Partial<PayoutRequest>): Promise<PayoutRequest> {
    const [updated] = await db
      .update(payoutRequests)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(payoutRequests.id, id))
      .returning();
    return updated;
  }

  // Billing Settings
  async getBillingSettings(): Promise<BillingSetting[]> {
    return await db.select().from(billingSettings).orderBy(billingSettings.settingKey);
  }

  async getBillingSetting(key: string): Promise<BillingSetting | undefined> {
    const [setting] = await db.select().from(billingSettings).where(eq(billingSettings.settingKey, key));
    return setting;
  }

  async updateBillingSetting(key: string, value: number, updatedBy: string): Promise<BillingSetting> {
    const [updated] = await db
      .update(billingSettings)
      .set({ settingValue: value.toString(), updatedBy, updatedAt: new Date() })
      .where(eq(billingSettings.settingKey, key))
      .returning();
    return updated;
  }

  async createBillingSetting(setting: InsertBillingSetting): Promise<BillingSetting> {
    const [newSetting] = await db.insert(billingSettings).values(setting).returning();
    return newSetting;
  }

  // Labourers
  async getLabourersByProvider(providerId: number): Promise<Labourer[]> {
    return await db
      .select()
      .from(labourers)
      .where(eq(labourers.providerId, providerId))
      .orderBy(desc(labourers.createdAt));
  }

  async getLabourer(id: number): Promise<(Labourer & { providerName: string }) | undefined> {
    const result = await db
      .select({
        labourer: labourers,
        providerName: providers.shopName,
      })
      .from(labourers)
      .leftJoin(providers, eq(labourers.providerId, providers.id))
      .where(eq(labourers.id, id));

    if (result.length === 0) return undefined;
    return {
      ...result[0].labourer,
      providerName: result[0].providerName || "Unknown",
    };
  }

  async getAllLabourers(status?: string): Promise<(Labourer & { providerName: string })[]> {
    const conditions = status ? [eq(labourers.status, status)] : [];
    
    const result = await db
      .select({
        labourer: labourers,
        providerName: providers.shopName,
      })
      .from(labourers)
      .leftJoin(providers, eq(labourers.providerId, providers.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(labourers.createdAt));

    return result.map(r => ({
      ...r.labourer,
      providerName: r.providerName || "Unknown",
    }));
  }

  async createLabourer(labourer: InsertLabourer): Promise<Labourer> {
    const [newLabourer] = await db.insert(labourers).values(labourer).returning();
    return newLabourer;
  }

  async updateLabourer(id: number, updates: Partial<Labourer>): Promise<Labourer> {
    const [updated] = await db
      .update(labourers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(labourers.id, id))
      .returning();
    return updated;
  }

  async deleteLabourer(id: number): Promise<void> {
    await db.delete(labourers).where(eq(labourers.id, id));
  }

  // Admin RBAC
  async getAdminRoles(): Promise<AdminRole[]> {
    return await db.select().from(adminRoles).orderBy(adminRoles.name);
  }

  async getAdminRole(id: number): Promise<AdminRole | undefined> {
    const [role] = await db.select().from(adminRoles).where(eq(adminRoles.id, id));
    return role;
  }

  async getAdminRoleByName(name: string): Promise<AdminRole | undefined> {
    const [role] = await db.select().from(adminRoles).where(eq(adminRoles.name, name));
    return role;
  }

  async createAdminRole(role: InsertAdminRole): Promise<AdminRole> {
    const [newRole] = await db.insert(adminRoles).values(role).returning();
    return newRole;
  }

  async updateAdminRole(id: number, updates: Partial<AdminRole>): Promise<AdminRole> {
    const [updated] = await db
      .update(adminRoles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(adminRoles.id, id))
      .returning();
    return updated;
  }

  async deleteAdminRole(id: number): Promise<void> {
    await db.delete(adminUserRoles).where(eq(adminUserRoles.adminRoleId, id));
    await db.delete(adminRoles).where(eq(adminRoles.id, id));
  }

  async getUserAdminRole(userId: string): Promise<(AdminUserRole & { role: AdminRole }) | undefined> {
    const result = await db
      .select({
        userRole: adminUserRoles,
        role: adminRoles,
      })
      .from(adminUserRoles)
      .innerJoin(adminRoles, eq(adminUserRoles.adminRoleId, adminRoles.id))
      .where(eq(adminUserRoles.userId, userId));

    if (result.length === 0) return undefined;
    return {
      ...result[0].userRole,
      role: result[0].role,
    };
  }

  async getAdminUsersWithRoles(): Promise<(User & { adminRole?: AdminRole })[]> {
    const adminUsers = await db.select().from(users).where(eq(users.role, "admin"));
    
    const result = await Promise.all(adminUsers.map(async (user) => {
      const userRole = await this.getUserAdminRole(user.id);
      return {
        ...user,
        adminRole: userRole?.role,
      };
    }));
    
    return result;
  }

  async assignAdminRole(userId: string, adminRoleId: number, assignedBy: string): Promise<AdminUserRole> {
    await db.delete(adminUserRoles).where(eq(adminUserRoles.userId, userId));
    const [newAssignment] = await db
      .insert(adminUserRoles)
      .values({ userId, adminRoleId, assignedBy })
      .returning();
    return newAssignment;
  }

  async removeAdminRole(userId: string): Promise<void> {
    await db.delete(adminUserRoles).where(eq(adminUserRoles.userId, userId));
  }

  async getUserPermissions(userId: string): Promise<string[]> {
    const userRole = await this.getUserAdminRole(userId);
    if (!userRole) return [];
    return userRole.role.permissions || [];
  }

  // System Settings
  async getSystemSettings(category?: string): Promise<SystemSetting[]> {
    if (category) {
      return db.select().from(systemSettings).where(eq(systemSettings.category, category));
    }
    return db.select().from(systemSettings);
  }

  async getSystemSetting(category: string, key: string): Promise<SystemSetting | undefined> {
    const [setting] = await db.select().from(systemSettings).where(
      and(eq(systemSettings.category, category), eq(systemSettings.settingKey, key))
    );
    return setting;
  }

  async updateSystemSetting(category: string, key: string, value: string, updatedBy: string): Promise<SystemSetting> {
    const [updated] = await db
      .update(systemSettings)
      .set({ settingValue: value, updatedBy, updatedAt: new Date() })
      .where(and(eq(systemSettings.category, category), eq(systemSettings.settingKey, key)))
      .returning();
    return updated;
  }

  async createSystemSetting(setting: InsertSystemSetting): Promise<SystemSetting> {
    const [created] = await db.insert(systemSettings).values(setting).returning();
    return created;
  }

  // ==================== Report Functions ====================

  async getCustomersReport(filters: { fromDate?: string; toDate?: string; district?: string; city?: string; isRegistered?: string }): Promise<User[]> {
    const conditions: any[] = [eq(users.role, "customer")];
    
    if (filters.fromDate) {
      conditions.push(gte(users.createdAt, new Date(filters.fromDate)));
    }
    if (filters.toDate) {
      conditions.push(lte(users.createdAt, new Date(filters.toDate + 'T23:59:59')));
    }
    if (filters.district) {
      conditions.push(eq(users.district, filters.district));
    }
    if (filters.city) {
      conditions.push(eq(users.city, filters.city));
    }
    if (filters.isRegistered) {
      conditions.push(eq(users.isRegistered, filters.isRegistered));
    }
    
    return db.select().from(users).where(and(...conditions)).orderBy(desc(users.createdAt)).limit(5000);
  }

  async getPartnersReport(filters: { fromDate?: string; toDate?: string; district?: string; city?: string; subscriptionStatus?: string; isVerified?: string }): Promise<any[]> {
    const conditions: any[] = [];
    
    if (filters.fromDate) {
      conditions.push(gte(users.createdAt, new Date(filters.fromDate)));
    }
    if (filters.toDate) {
      conditions.push(lte(users.createdAt, new Date(filters.toDate + 'T23:59:59')));
    }
    if (filters.district) {
      conditions.push(eq(providers.shopDistrict, filters.district));
    }
    if (filters.city) {
      conditions.push(eq(providers.shopCity, filters.city));
    }
    if (filters.subscriptionStatus === 'active') {
      conditions.push(eq(providers.subscriptionActive, true));
    } else if (filters.subscriptionStatus === 'inactive') {
      conditions.push(eq(providers.subscriptionActive, false));
    }
    if (filters.isVerified === 'true') {
      conditions.push(eq(providers.isVerified, true));
    } else if (filters.isVerified === 'false') {
      conditions.push(eq(providers.isVerified, false));
    }
    
    const result = await db
      .select({
        provider: providers,
        user: users,
      })
      .from(providers)
      .innerJoin(users, eq(providers.userId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(providers.id))
      .limit(5000);
    
    return result.map(r => ({
      ...r.provider,
      user: r.user,
      fullName: r.user.fullName,
      phoneNumber: r.user.phoneNumber,
      email: r.user.email,
      createdAt: r.user.createdAt,
    }));
  }

  async getProductsReport(filters: { category?: string; brand?: string; inStock?: boolean; minPrice?: number; maxPrice?: number }): Promise<any[]> {
    const conditions: any[] = [];
    
    if (filters.category) {
      conditions.push(eq(products.category, filters.category));
    }
    if (filters.brand) {
      conditions.push(eq(products.brand, filters.brand));
    }
    if (filters.inStock !== undefined) {
      conditions.push(eq(products.inStock, filters.inStock));
    }
    if (filters.minPrice !== undefined) {
      conditions.push(gte(products.customerPrice, String(filters.minPrice)));
    }
    if (filters.maxPrice !== undefined) {
      conditions.push(lte(products.customerPrice, String(filters.maxPrice)));
    }
    
    return db.select().from(products)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(products.id))
      .limit(5000);
  }

  async getSalesReport(filters: { fromDate?: string; toDate?: string; status?: string; paymentStatus?: string; userType?: string }): Promise<any[]> {
    const conditions: any[] = [];
    
    if (filters.fromDate) {
      conditions.push(gte(orders.createdAt, new Date(filters.fromDate)));
    }
    if (filters.toDate) {
      conditions.push(lte(orders.createdAt, new Date(filters.toDate + 'T23:59:59')));
    }
    if (filters.status) {
      conditions.push(eq(orders.status, filters.status));
    }
    if (filters.paymentStatus) {
      conditions.push(eq(orders.paymentStatus, filters.paymentStatus));
    }
    if (filters.userType) {
      conditions.push(eq(orders.userType, filters.userType));
    }
    
    const result = await db
      .select({
        order: orders,
        user: users,
      })
      .from(orders)
      .innerJoin(users, eq(orders.userId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(orders.createdAt))
      .limit(5000);
    
    return result.map(r => ({
      ...r.order,
      customerName: r.user.fullName,
      customerPhone: r.user.phoneNumber,
      customerEmail: r.user.email,
    }));
  }

  async getLeadsReport(filters: { fromDate?: string; toDate?: string; status?: string; priority?: string; source?: string; providerId?: number }): Promise<any[]> {
    const conditions: any[] = [];
    
    if (filters.fromDate) {
      conditions.push(gte(leads.createdAt, new Date(filters.fromDate)));
    }
    if (filters.toDate) {
      conditions.push(lte(leads.createdAt, new Date(filters.toDate + 'T23:59:59')));
    }
    if (filters.status) {
      conditions.push(eq(leads.status, filters.status));
    }
    if (filters.priority) {
      conditions.push(eq(leads.priority, filters.priority));
    }
    if (filters.source) {
      conditions.push(eq(leads.source, filters.source));
    }
    if (filters.providerId) {
      conditions.push(eq(leads.providerId, filters.providerId));
    }
    
    const result = await db
      .select({
        lead: leads,
        customer: users,
      })
      .from(leads)
      .innerJoin(users, eq(leads.customerId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(leads.createdAt))
      .limit(5000);
    
    return result.map(r => ({
      ...r.lead,
      customerName: r.customer.fullName,
      customerPhone: r.customer.phoneNumber,
      customerCity: r.customer.city,
    }));
  }

  async getNvrsReport(filters: { fromDate?: string; toDate?: string; brand?: string; providerId?: number; customerId?: string }): Promise<any[]> {
    const conditions: any[] = [];
    
    if (filters.fromDate) {
      conditions.push(gte(nvrs.createdAt, new Date(filters.fromDate)));
    }
    if (filters.toDate) {
      conditions.push(lte(nvrs.createdAt, new Date(filters.toDate + 'T23:59:59')));
    }
    if (filters.brand) {
      conditions.push(eq(nvrs.brand, filters.brand));
    }
    if (filters.providerId) {
      conditions.push(eq(nvrs.providerId, filters.providerId));
    }
    if (filters.customerId) {
      conditions.push(eq(nvrs.customerId, filters.customerId));
    }
    
    const result = await db
      .select({
        nvr: nvrs,
        customer: users,
      })
      .from(nvrs)
      .innerJoin(users, eq(nvrs.customerId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(nvrs.createdAt))
      .limit(5000);
    
    return result.map(r => ({
      ...r.nvr,
      customerName: r.customer.fullName,
      customerPhone: r.customer.phoneNumber,
    }));
  }

  async getNvrIssuesReport(filters: { fromDate?: string; toDate?: string; status?: string; severity?: string; incidentType?: string }): Promise<any[]> {
    const conditions: any[] = [];
    
    if (filters.fromDate) {
      conditions.push(gte(nvrIssues.createdAt, new Date(filters.fromDate)));
    }
    if (filters.toDate) {
      conditions.push(lte(nvrIssues.createdAt, new Date(filters.toDate + 'T23:59:59')));
    }
    if (filters.status) {
      conditions.push(eq(nvrIssues.status, filters.status));
    }
    if (filters.severity) {
      conditions.push(eq(nvrIssues.severity, filters.severity));
    }
    if (filters.incidentType) {
      conditions.push(eq(nvrIssues.incidentType, filters.incidentType));
    }
    
    return db.select().from(nvrIssues)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(nvrIssues.createdAt))
      .limit(5000);
  }

  async getWorkersReport(filters: { fromDate?: string; toDate?: string; status?: string; providerId?: number; hasAadhaar?: boolean }): Promise<any[]> {
    const conditions: any[] = [];
    
    if (filters.fromDate) {
      conditions.push(gte(labourers.createdAt, new Date(filters.fromDate)));
    }
    if (filters.toDate) {
      conditions.push(lte(labourers.createdAt, new Date(filters.toDate + 'T23:59:59')));
    }
    if (filters.status) {
      conditions.push(eq(labourers.status, filters.status));
    }
    if (filters.providerId) {
      conditions.push(eq(labourers.providerId, filters.providerId));
    }
    if (filters.hasAadhaar === true) {
      conditions.push(sql`${labourers.aadhaarNumber} IS NOT NULL AND ${labourers.aadhaarNumber} != ''`);
    } else if (filters.hasAadhaar === false) {
      conditions.push(sql`(${labourers.aadhaarNumber} IS NULL OR ${labourers.aadhaarNumber} = '')`);
    }
    
    const result = await db
      .select({
        labourer: labourers,
        provider: providers,
      })
      .from(labourers)
      .innerJoin(providers, eq(labourers.providerId, providers.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(labourers.createdAt))
      .limit(5000);
    
    return result.map(r => ({
      ...r.labourer,
      providerName: r.provider.shopName || r.provider.ownerName,
      providerPhone: r.provider.shopContact,
    }));
  }

  async getAllProviders(): Promise<any[]> {
    return db.select().from(providers).orderBy(providers.id);
  }

  // ==================== Support Tariffs ====================

  async getSupportTariffs(activeOnly?: boolean): Promise<SupportTariff[]> {
    if (activeOnly) {
      return db.select().from(supportTariffs).where(eq(supportTariffs.isActive, true)).orderBy(supportTariffs.category, supportTariffs.name);
    }
    return db.select().from(supportTariffs).orderBy(supportTariffs.category, supportTariffs.name);
  }

  async getSupportTariff(id: number): Promise<SupportTariff | undefined> {
    const [tariff] = await db.select().from(supportTariffs).where(eq(supportTariffs.id, id));
    return tariff;
  }

  async createSupportTariff(tariff: InsertSupportTariff): Promise<SupportTariff> {
    const [created] = await db.insert(supportTariffs).values(tariff).returning();
    return created;
  }

  async updateSupportTariff(id: number, updates: Partial<InsertSupportTariff>): Promise<SupportTariff> {
    const [updated] = await db.update(supportTariffs).set({ ...updates, updatedAt: new Date() }).where(eq(supportTariffs.id, id)).returning();
    return updated;
  }

  async deleteSupportTariff(id: number): Promise<void> {
    await db.update(supportTariffs).set({ isActive: false }).where(eq(supportTariffs.id, id));
  }

  // ==================== Support Tickets ====================

  async getSupportTickets(filters?: { status?: string; providerId?: number; assignedTo?: string }): Promise<(SupportTicket & { providerName?: string; tariffName?: string; assignedName?: string })[]> {
    const conditions: any[] = [];
    if (filters?.status) conditions.push(eq(supportTickets.status, filters.status));
    if (filters?.providerId) conditions.push(eq(supportTickets.providerId, filters.providerId));
    if (filters?.assignedTo) conditions.push(eq(supportTickets.assignedTo, filters.assignedTo));

    const tickets = conditions.length > 0
      ? await db.select().from(supportTickets).where(and(...conditions)).orderBy(desc(supportTickets.createdAt))
      : await db.select().from(supportTickets).orderBy(desc(supportTickets.createdAt));

    const enriched = await Promise.all(tickets.map(async (ticket) => {
      const [provider] = await db.select({ user: users }).from(providers).innerJoin(users, eq(providers.userId, users.id)).where(eq(providers.id, ticket.providerId));
      const tariff = await this.getSupportTariff(ticket.tariffId);
      const assignedUser = ticket.assignedTo ? await this.getUser(ticket.assignedTo) : undefined;
      return {
        ...ticket,
        providerName: provider?.user?.fullName || 'Unknown',
        tariffName: tariff?.name || 'Unknown',
        tariffCategory: tariff?.category || 'general',
        tariffDuration: tariff?.durationMinutes || 30,
        tariffPrice: tariff?.price || '0',
        assignedName: assignedUser?.fullName || undefined,
      };
    }));

    return enriched;
  }

  async getSupportTicket(id: number): Promise<(SupportTicket & { providerName?: string; tariffName?: string; tariffCategory?: string; tariffDuration?: number; tariffPrice?: string; assignedName?: string }) | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    if (!ticket) return undefined;

    const [provider] = await db.select({ user: users }).from(providers).innerJoin(users, eq(providers.userId, users.id)).where(eq(providers.id, ticket.providerId));
    const tariff = await this.getSupportTariff(ticket.tariffId);
    const assignedUser = ticket.assignedTo ? await this.getUser(ticket.assignedTo) : undefined;

    return {
      ...ticket,
      providerName: provider?.user?.fullName || 'Unknown',
      tariffName: tariff?.name || 'Unknown',
      tariffCategory: tariff?.category || 'general',
      tariffDuration: tariff?.durationMinutes || 30,
      tariffPrice: tariff?.price || '0',
      assignedName: assignedUser?.fullName || undefined,
    };
  }

  async getSupportTicketEnriched(id: number): Promise<(SupportTicket & { 
    providerName?: string; 
    providerPhone?: string;
    shopName?: string;
    tariffName?: string; 
    tariffCategory?: string;
    tariffDuration?: number;
    tariffPrice?: string;
    assignedToName?: string;
  }) | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    if (!ticket) return undefined;

    const [providerData] = await db
      .select({ provider: providers, user: users })
      .from(providers)
      .innerJoin(users, eq(providers.userId, users.id))
      .where(eq(providers.id, ticket.providerId));
    
    const tariff = await this.getSupportTariff(ticket.tariffId);
    const assignedUser = ticket.assignedTo ? await this.getUser(ticket.assignedTo) : undefined;

    return {
      ...ticket,
      providerName: providerData?.user?.fullName || 'Unknown',
      providerPhone: providerData?.user?.phoneNumber || '',
      shopName: providerData?.provider?.shopName || '',
      tariffName: tariff?.name || 'Unknown',
      tariffCategory: tariff?.category || 'other',
      tariffDuration: tariff?.durationMinutes || 30,
      tariffPrice: tariff?.price as string || '0',
      assignedToName: assignedUser?.fullName || undefined,
    };
  }

  async getSupportTicketByNumber(ticketNumber: string): Promise<SupportTicket | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.ticketNumber, ticketNumber));
    return ticket;
  }

  async createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket> {
    // Generate ticket number
    const now = new Date();
    const prefix = `SUP${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
    const existingCount = await db.select({ count: sql<number>`count(*)::int` }).from(supportTickets).where(ilike(supportTickets.ticketNumber, `${prefix}%`));
    const ticketNumber = `${prefix}${String((existingCount[0]?.count || 0) + 1).padStart(4, '0')}`;

    const [created] = await db.insert(supportTickets).values({ ...ticket, ticketNumber }).returning();
    return created;
  }

  async updateSupportTicket(id: number, updates: Partial<SupportTicket>): Promise<SupportTicket> {
    const [updated] = await db.update(supportTickets).set({ ...updates, updatedAt: new Date() }).where(eq(supportTickets.id, id)).returning();
    return updated;
  }

  async getProviderSupportTickets(providerId: number): Promise<SupportTicket[]> {
    return db.select().from(supportTickets).where(eq(supportTickets.providerId, providerId)).orderBy(desc(supportTickets.createdAt));
  }

  // ==================== Support Appointments ====================

  async getSupportAppointments(ticketId: number): Promise<SupportAppointment[]> {
    return db.select().from(supportAppointments).where(eq(supportAppointments.ticketId, ticketId)).orderBy(desc(supportAppointments.createdAt));
  }

  async createSupportAppointment(appointment: InsertSupportAppointment): Promise<SupportAppointment> {
    const [created] = await db.insert(supportAppointments).values(appointment).returning();
    return created;
  }

  async updateSupportAppointment(id: number, updates: Partial<SupportAppointment>): Promise<SupportAppointment> {
    const [updated] = await db.update(supportAppointments).set(updates).where(eq(supportAppointments.id, id)).returning();
    return updated;
  }

  async getUpcomingAppointments(userId?: string): Promise<(SupportAppointment & { ticketNumber?: string; providerName?: string })[]> {
    const now = new Date();
    const appointments = await db.select().from(supportAppointments)
      .where(and(
        eq(supportAppointments.status, 'confirmed'),
        gte(supportAppointments.startTime, now)
      ))
      .orderBy(supportAppointments.startTime);

    const enriched = await Promise.all(appointments.map(async (apt) => {
      const ticket = await this.getSupportTicket(apt.ticketId);
      return {
        ...apt,
        ticketNumber: ticket?.ticketNumber,
        providerName: ticket?.providerName,
      };
    }));

    return enriched;
  }

  async getSupportDashboardStats(): Promise<{
    totalTickets: number;
    pendingTickets: number;
    completedTickets: number;
    inProgressTickets: number;
    totalRevenue: number;
    averageSessionMinutes: number;
    ticketsByStatus: { status: string; count: number }[];
    ticketsByCategory: { category: string; count: number }[];
    revenueByMonth: { month: string; amount: number }[];
    ticketsByMonth: { month: string; count: number }[];
    recentTickets: (SupportTicket & { providerName?: string; tariffName?: string })[];
    topProviders: { providerId: number; providerName: string; ticketCount: number }[];
  }> {
    const allTickets = await db.select().from(supportTickets);
    const allTariffs = await db.select().from(supportTariffs);
    const allProviders = await db.select().from(providers);

    const tariffMap = new Map(allTariffs.map(t => [t.id, t]));
    const providerMap = new Map(allProviders.map(p => [p.id, p]));

    const totalTickets = allTickets.length;
    const pendingTickets = allTickets.filter(t => t.status === 'pending').length;
    const completedTickets = allTickets.filter(t => t.status === 'completed').length;
    const inProgressTickets = allTickets.filter(t => t.status === 'in_progress').length;

    let totalRevenue = 0;
    let totalSessionMinutes = 0;
    let sessionCount = 0;

    for (const ticket of allTickets) {
      if (ticket.status === 'completed') {
        const tariff = tariffMap.get(ticket.tariffId);
        if (tariff) {
          totalRevenue += parseFloat(tariff.price || '0');
          totalSessionMinutes += tariff.durationMinutes;
          sessionCount++;
        }
      }
    }

    const averageSessionMinutes = sessionCount > 0 ? Math.round(totalSessionMinutes / sessionCount) : 0;

    const statusCounts: Record<string, number> = {};
    for (const ticket of allTickets) {
      statusCounts[ticket.status] = (statusCounts[ticket.status] || 0) + 1;
    }
    const ticketsByStatus = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));

    const categoryCounts: Record<string, number> = {};
    for (const ticket of allTickets) {
      const tariff = tariffMap.get(ticket.tariffId);
      if (tariff) {
        categoryCounts[tariff.category] = (categoryCounts[tariff.category] || 0) + 1;
      }
    }
    const ticketsByCategory = Object.entries(categoryCounts).map(([category, count]) => ({ category, count }));

    const monthRevenue: Record<string, number> = {};
    const monthTickets: Record<string, number> = {};
    for (const ticket of allTickets) {
      const month = ticket.createdAt ? new Date(ticket.createdAt).toISOString().slice(0, 7) : '';
      if (month) {
        monthTickets[month] = (monthTickets[month] || 0) + 1;
        if (ticket.status === 'completed') {
          const tariff = tariffMap.get(ticket.tariffId);
          if (tariff) {
            monthRevenue[month] = (monthRevenue[month] || 0) + parseFloat(tariff.price || '0');
          }
        }
      }
    }
    const revenueByMonth = Object.entries(monthRevenue)
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12);
    const ticketsByMonth = Object.entries(monthTickets)
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12);

    const recentTickets = allTickets
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .slice(0, 10)
      .map(ticket => ({
        ...ticket,
        providerName: providerMap.get(ticket.providerId)?.shopName || undefined,
        tariffName: tariffMap.get(ticket.tariffId)?.name || undefined,
      }));

    const providerCounts: Record<number, number> = {};
    for (const ticket of allTickets) {
      providerCounts[ticket.providerId] = (providerCounts[ticket.providerId] || 0) + 1;
    }
    const topProviders = Object.entries(providerCounts)
      .map(([providerId, ticketCount]) => ({
        providerId: parseInt(providerId),
        providerName: providerMap.get(parseInt(providerId))?.shopName || 'Unknown',
        ticketCount,
      }))
      .sort((a, b) => b.ticketCount - a.ticketCount)
      .slice(0, 5);

    return {
      totalTickets,
      pendingTickets,
      completedTickets,
      inProgressTickets,
      totalRevenue,
      averageSessionMinutes,
      ticketsByStatus,
      ticketsByCategory,
      revenueByMonth,
      ticketsByMonth,
      recentTickets,
      topProviders,
    };
  }

  async getSupportTeamMembers(): Promise<(SupportTeamMember & { username?: string; email?: string })[]> {
    const members = await db.select().from(supportTeamMembers).orderBy(supportTeamMembers.displayName);
    const enriched = await Promise.all(members.map(async (m) => {
      const user = await this.getUser(m.userId);
      return {
        ...m,
        username: user?.username || undefined,
        email: user?.email || undefined,
      };
    }));
    return enriched;
  }

  async getSupportTeamMember(id: number): Promise<(SupportTeamMember & { username?: string; email?: string }) | undefined> {
    const [member] = await db.select().from(supportTeamMembers).where(eq(supportTeamMembers.id, id));
    if (!member) return undefined;
    const user = await this.getUser(member.userId);
    return {
      ...member,
      username: user?.username || undefined,
      email: user?.email || undefined,
    };
  }

  async getSupportTeamMemberByUserId(userId: string): Promise<SupportTeamMember | undefined> {
    const [member] = await db.select().from(supportTeamMembers).where(eq(supportTeamMembers.userId, userId));
    return member;
  }

  async createSupportTeamMember(member: InsertSupportTeamMember): Promise<SupportTeamMember> {
    const [created] = await db.insert(supportTeamMembers).values(member).returning();
    return created;
  }

  async updateSupportTeamMember(id: number, updates: Partial<SupportTeamMember>): Promise<SupportTeamMember> {
    const [updated] = await db.update(supportTeamMembers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(supportTeamMembers.id, id))
      .returning();
    return updated;
  }

  async deleteSupportTeamMember(id: number): Promise<void> {
    await db.delete(supportTeamMembers).where(eq(supportTeamMembers.id, id));
  }

  async getAvailableSupportTeamMembers(): Promise<(SupportTeamMember & { username?: string })[]> {
    const members = await db.select().from(supportTeamMembers)
      .where(and(
        eq(supportTeamMembers.status, 'active'),
        eq(supportTeamMembers.isAvailable, true)
      ))
      .orderBy(supportTeamMembers.currentTicketCount);
    const enriched = await Promise.all(members.map(async (m) => {
      const user = await this.getUser(m.userId);
      return {
        ...m,
        username: user?.username || undefined,
      };
    }));
    return enriched.filter(m => (m.currentTicketCount || 0) < (m.maxConcurrentTickets || 5));
  }

  async incrementTeamMemberTicketCount(userId: string): Promise<void> {
    await db.update(supportTeamMembers)
      .set({ 
        currentTicketCount: sql`${supportTeamMembers.currentTicketCount} + 1`,
        totalTicketsHandled: sql`${supportTeamMembers.totalTicketsHandled} + 1`,
        updatedAt: new Date()
      })
      .where(eq(supportTeamMembers.userId, userId));
  }

  async decrementTeamMemberTicketCount(userId: string): Promise<void> {
    await db.update(supportTeamMembers)
      .set({ 
        currentTicketCount: sql`GREATEST(0, ${supportTeamMembers.currentTicketCount} - 1)`,
        updatedAt: new Date()
      })
      .where(eq(supportTeamMembers.userId, userId));
  }

  async getAdminUsersForSupportTeam(): Promise<{ id: string; username: string | null; firstName: string | null; lastName: string | null }[]> {
    const adminUsers = await db.select({
      id: users.id,
      username: users.username,
      firstName: users.firstName,
      lastName: users.lastName,
    }).from(users).where(eq(users.role, 'admin'));
    
    const existingMembers = await db.select({ userId: supportTeamMembers.userId }).from(supportTeamMembers);
    const existingUserIds = new Set(existingMembers.map(m => m.userId));
    
    return adminUsers.filter(u => !existingUserIds.has(u.id));
  }

  // Broadcast Templates
  async getBroadcastTemplates(): Promise<BroadcastTemplate[]> {
    return db.select().from(broadcastTemplates).orderBy(desc(broadcastTemplates.createdAt));
  }

  async getBroadcastTemplate(id: number): Promise<BroadcastTemplate | undefined> {
    const [template] = await db.select().from(broadcastTemplates).where(eq(broadcastTemplates.id, id));
    return template;
  }

  async createBroadcastTemplate(template: InsertBroadcastTemplate): Promise<BroadcastTemplate> {
    const [created] = await db.insert(broadcastTemplates).values(template).returning();
    return created;
  }

  async updateBroadcastTemplate(id: number, updates: Partial<BroadcastTemplate>): Promise<BroadcastTemplate> {
    const [updated] = await db.update(broadcastTemplates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(broadcastTemplates.id, id))
      .returning();
    return updated;
  }

  async deleteBroadcastTemplate(id: number): Promise<void> {
    await db.delete(broadcastTemplates).where(eq(broadcastTemplates.id, id));
  }

  // Broadcast Campaigns
  async getBroadcastCampaigns(): Promise<BroadcastCampaign[]> {
    return db.select().from(broadcastCampaigns).orderBy(desc(broadcastCampaigns.createdAt));
  }

  async getBroadcastCampaign(id: number): Promise<BroadcastCampaign | undefined> {
    const [campaign] = await db.select().from(broadcastCampaigns).where(eq(broadcastCampaigns.id, id));
    return campaign;
  }

  async createBroadcastCampaign(campaign: InsertBroadcastCampaign): Promise<BroadcastCampaign> {
    const [created] = await db.insert(broadcastCampaigns).values(campaign as any).returning();
    return created;
  }

  async updateBroadcastCampaign(id: number, updates: Partial<BroadcastCampaign>): Promise<BroadcastCampaign> {
    const [updated] = await db.update(broadcastCampaigns)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(broadcastCampaigns.id, id))
      .returning();
    return updated;
  }

  async deleteBroadcastCampaign(id: number): Promise<void> {
    await db.delete(broadcastRecipients).where(eq(broadcastRecipients.campaignId, id));
    await db.delete(broadcastCampaigns).where(eq(broadcastCampaigns.id, id));
  }

  // Broadcast Recipients
  async getBroadcastRecipientsByCampaign(campaignId: number): Promise<BroadcastRecipient[]> {
    return db.select().from(broadcastRecipients).where(eq(broadcastRecipients.campaignId, campaignId));
  }

  async createBroadcastRecipient(recipient: InsertBroadcastRecipient): Promise<BroadcastRecipient> {
    const [created] = await db.insert(broadcastRecipients).values(recipient).returning();
    return created;
  }

  async updateBroadcastRecipient(id: number, updates: Partial<BroadcastRecipient>): Promise<BroadcastRecipient> {
    const [updated] = await db.update(broadcastRecipients)
      .set(updates)
      .where(eq(broadcastRecipients.id, id))
      .returning();
    return updated;
  }
  async createAuditLog(data: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db.insert(auditLogs).values(data).returning();
    return log;
  }

  async getAuditLogs(filters?: { entityType?: string; action?: string; limit?: number; offset?: number }): Promise<{ logs: AuditLog[]; total: number }> {
    const conditions = [];
    if (filters?.entityType) {
      conditions.push(eq(auditLogs.entityType, filters.entityType));
    }
    if (filters?.action) {
      conditions.push(eq(auditLogs.action, filters.action));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db.select({ count: count() }).from(auditLogs).where(whereClause);
    const total = totalResult?.count || 0;

    let query = db.select().from(auditLogs).where(whereClause).orderBy(desc(auditLogs.createdAt));

    const limit = filters?.limit || 50;
    const offset = filters?.offset || 0;

    const logs = await query.limit(limit).offset(offset);

    return { logs, total };
  }
}

export const storage = new DatabaseStorage();
