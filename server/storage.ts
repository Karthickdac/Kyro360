import { db } from "./db";
import {
  users, providers, services, leads, products, orders, orderItems, providerReviews, conversations, messages,
  productCategories, productBrands, cartItems, subscriptionPlans, partnerSubscriptions, dvrs,
  type User, type Provider, type InsertProvider, type Service, type InsertService,
  type Lead, type InsertLead, type Product, type InsertProduct, type Order, type InsertOrder, type OrderItem,
  type ProviderReview, type InsertReview, type Conversation, type Message, type InsertMessage,
  type ProductCategory, type ProductBrand, type CartItem,
  type SubscriptionPlan, type InsertSubscriptionPlan, type PartnerSubscription, type InsertPartnerSubscription,
  type Dvr, type InsertDvr
} from "@shared/schema";
import { type UpsertUser } from "@shared/models/auth";
import { eq, ilike, and, desc, avg, sql, or, count } from "drizzle-orm";

export interface IStorage {
  // User & Auth
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByPhone(phoneNumber: string): Promise<User | undefined>;
  getUsersByRole(role: string): Promise<User[]>;
  createUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;

  // Providers
  getProvider(id: number): Promise<Provider | undefined>;
  getProviderByUserId(userId: string): Promise<Provider | undefined>;
  getProviders(search?: string): Promise<Provider[]>;
  createProvider(provider: InsertProvider): Promise<Provider>;
  updateProvider(id: number, updates: Partial<InsertProvider>): Promise<Provider>;

  // Services
  getServices(providerId?: number, category?: string): Promise<Service[]>;
  createService(service: InsertService): Promise<Service>;

  // Leads
  getLeads(role?: string, userId?: string): Promise<Lead[]>;
  getLead(id: number): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: number, updates: Partial<Lead>): Promise<Lead>;
  createLeadFromCall(customerId: string, providerId: number, description: string): Promise<Lead>;
  getLeadsWithDetails(): Promise<(Lead & { customerName?: string; customerPhone?: string; customerCity?: string; providerName?: string; providerPhone?: string })[]>;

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

  // DVR Management
  getDvrs(): Promise<(Dvr & { customerName: string; customerPhone: string; providerName: string })[]>;
  getDvrsByProvider(providerId: number): Promise<(Dvr & { customerName: string; customerPhone: string })[]>;
  getDvrsByCustomer(customerId: string): Promise<(Dvr & { providerName: string; providerPhone: string })[]>;
  getDvr(id: number): Promise<Dvr | undefined>;
  createDvr(dvr: InsertDvr): Promise<Dvr>;
  updateDvr(id: number, updates: Partial<Dvr>): Promise<Dvr>;
  deleteDvr(id: number): Promise<void>;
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

  async getUsersByRole(role: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role));
  }

  async getProvider(id: number): Promise<Provider | undefined> {
    const [provider] = await db.select().from(providers).where(eq(providers.id, id));
    return provider;
  }

  async getProviderByUserId(userId: string): Promise<Provider | undefined> {
    const [provider] = await db.select().from(providers).where(eq(providers.userId, userId));
    return provider;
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

  async createProvider(provider: InsertProvider): Promise<Provider> {
    const [newProvider] = await db.insert(providers).values(provider).returning();
    return newProvider;
  }

  async updateProvider(id: number, updates: Partial<InsertProvider>): Promise<Provider> {
    const [updated] = await db.update(providers).set(updates).where(eq(providers.id, id)).returning();
    return updated;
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

  async getLeadsWithDetails(): Promise<(Lead & { customerName?: string; customerPhone?: string; customerCity?: string; providerName?: string; providerPhone?: string })[]> {
    const allLeads = await db.select().from(leads).orderBy(desc(leads.createdAt));
    
    const result = await Promise.all(allLeads.map(async (lead) => {
      let customerName: string | undefined;
      let customerPhone: string | undefined;
      let customerCity: string | undefined;
      let providerName: string | undefined;
      let providerPhone: string | undefined;

      if (lead.customerId) {
        const customer = await this.getUser(lead.customerId);
        if (customer) {
          customerName = customer.fullName || customer.username || undefined;
          customerPhone = customer.phoneNumber || undefined;
          customerCity = customer.city || undefined;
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
        providerName,
        providerPhone,
      };
    }));

    return result;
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

  // DVR Management
  async getDvrs(): Promise<(Dvr & { customerName: string; customerPhone: string; providerName: string })[]> {
    const results = await db
      .select({
        id: dvrs.id,
        serialNumber: dvrs.serialNumber,
        brand: dvrs.brand,
        model: dvrs.model,
        customerId: dvrs.customerId,
        providerId: dvrs.providerId,
        installedAt: dvrs.installedAt,
        notes: dvrs.notes,
        createdAt: dvrs.createdAt,
        updatedAt: dvrs.updatedAt,
        customerName: users.firstName,
        customerPhone: users.phoneNumber,
        providerName: providers.shopName,
      })
      .from(dvrs)
      .innerJoin(users, eq(dvrs.customerId, users.id))
      .innerJoin(providers, eq(dvrs.providerId, providers.id))
      .orderBy(desc(dvrs.createdAt));
    
    return results.map(r => ({
      ...r,
      customerName: r.customerName || "Unknown",
      customerPhone: r.customerPhone || "",
      providerName: r.providerName || "Unknown",
    }));
  }

  async getDvrsByProvider(providerId: number): Promise<(Dvr & { customerName: string; customerPhone: string })[]> {
    const results = await db
      .select({
        id: dvrs.id,
        serialNumber: dvrs.serialNumber,
        brand: dvrs.brand,
        model: dvrs.model,
        customerId: dvrs.customerId,
        providerId: dvrs.providerId,
        installedAt: dvrs.installedAt,
        notes: dvrs.notes,
        createdAt: dvrs.createdAt,
        updatedAt: dvrs.updatedAt,
        customerName: users.firstName,
        customerPhone: users.phoneNumber,
      })
      .from(dvrs)
      .innerJoin(users, eq(dvrs.customerId, users.id))
      .where(eq(dvrs.providerId, providerId))
      .orderBy(desc(dvrs.createdAt));
    
    return results.map(r => ({
      ...r,
      customerName: r.customerName || "Unknown",
      customerPhone: r.customerPhone || "",
    }));
  }

  async getDvrsByCustomer(customerId: string): Promise<(Dvr & { providerName: string; providerPhone: string })[]> {
    const results = await db
      .select({
        id: dvrs.id,
        serialNumber: dvrs.serialNumber,
        brand: dvrs.brand,
        model: dvrs.model,
        customerId: dvrs.customerId,
        providerId: dvrs.providerId,
        installedAt: dvrs.installedAt,
        notes: dvrs.notes,
        createdAt: dvrs.createdAt,
        updatedAt: dvrs.updatedAt,
        providerName: providers.shopName,
        providerPhone: providers.shopContact,
      })
      .from(dvrs)
      .innerJoin(providers, eq(dvrs.providerId, providers.id))
      .where(eq(dvrs.customerId, customerId))
      .orderBy(desc(dvrs.createdAt));
    
    return results.map(r => ({
      ...r,
      providerName: r.providerName || "Unknown",
      providerPhone: r.providerPhone || "",
    }));
  }

  async getDvr(id: number): Promise<Dvr | undefined> {
    const [dvr] = await db.select().from(dvrs).where(eq(dvrs.id, id));
    return dvr;
  }

  async createDvr(dvr: InsertDvr): Promise<Dvr> {
    const [newDvr] = await db.insert(dvrs).values(dvr).returning();
    return newDvr;
  }

  async updateDvr(id: number, updates: Partial<Dvr>): Promise<Dvr> {
    const [updated] = await db
      .update(dvrs)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(dvrs.id, id))
      .returning();
    return updated;
  }

  async deleteDvr(id: number): Promise<void> {
    await db.delete(dvrs).where(eq(dvrs.id, id));
  }
}

export const storage = new DatabaseStorage();
