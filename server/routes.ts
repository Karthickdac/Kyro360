import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth } from "./replit_integrations/auth";
import { pingSMS } from "./pingsms";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth setup
  setupAuth(app);

  // OTP Routes (Dev mode: bypass validation)
  const DEV_MODE = process.env.NODE_ENV === "development";

  app.post(api.users.sendOtp.path, async (req, res) => {
    try {
      console.log("[OTP] Send request body:", req.body);
      const { phoneNumber } = api.users.sendOtp.input.parse(req.body);
      console.log("[OTP] Phone number:", phoneNumber);
      
      let user = await storage.getUserByPhone(phoneNumber);
      
      if (!user) {
        console.log("[OTP] Creating new user for:", phoneNumber);
        user = await storage.createUser({
          phoneNumber,
          username: `user_${phoneNumber}`,
          role: "customer"
        });
      }

      if (DEV_MODE) {
        // Dev mode: use fixed OTP "123456"
        await storage.updateUser(user.id, {
          otp: "123456",
          otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000)
        });
        console.log(`[DEV] OTP for ${phoneNumber}: 123456`);
        return res.json({ success: true, message: "OTP sent (dev mode: use 123456)" });
      }

      const otp = pingSMS.generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      await storage.updateUser(user.id, {
        otp,
        otpExpiresAt: expiresAt
      });

      const result = await pingSMS.sendOTP(phoneNumber, otp);
      if (result.success) {
        res.json({ success: true, message: "OTP sent successfully" });
      } else {
        res.status(500).json({ success: false, message: "Failed to send OTP" });
      }
    } catch (err: any) {
      console.error("[OTP] Error:", err.message || err);
      res.status(400).json({ message: "Invalid request", error: err.message });
    }
  });

  app.post(api.users.verifyOtp.path, async (req, res) => {
    try {
      const { phoneNumber, otp } = api.users.verifyOtp.input.parse(req.body);
      let user = await storage.getUserByPhone(phoneNumber);

      if (DEV_MODE) {
        // Dev mode: accept any OTP, create user if needed
        if (!user) {
          user = await storage.createUser({
            phoneNumber,
            username: `user_${phoneNumber}`,
            role: "customer"
          });
        }
        req.login({ claims: { sub: user.id } }, (err) => {
          if (err) return res.status(500).json({ message: "Login failed" });
          res.json(user);
        });
        return;
      }

      if (!user || user.otp !== otp || !user.otpExpiresAt || user.otpExpiresAt < new Date()) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
      }

      await storage.updateUser(user.id, { otp: null, otpExpiresAt: null });

      req.login({ claims: { sub: user.id } }, (err) => {
        if (err) return res.status(500).json({ message: "Login failed" });
        res.json(user);
      });
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  // API Routes
  
  // Users - get current authenticated user with full data
  app.get(api.users.me.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub || sessionUser?.id;
    if (!userId) return res.sendStatus(401);
    const user = await storage.getUser(userId);
    if (!user) return res.sendStatus(401);
    res.json(user);
  });

  app.get("/api/auth/user", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub || sessionUser?.id;
    if (!userId) return res.sendStatus(401);
    const user = await storage.getUser(userId);
    if (!user) return res.sendStatus(401);
    res.json(user);
  });

  // Providers
  app.get(api.providers.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const providers = await storage.getProviders(search);
    res.json(providers);
  });

  app.get(api.providers.get.path, async (req, res) => {
    const provider = await storage.getProvider(Number(req.params.id));
    if (!provider) return res.status(404).json({ message: "Provider not found" });
    res.json(provider);
  });
  
  app.put(api.providers.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    // TODO: Verify user owns this provider profile
    const input = api.providers.update.input.parse(req.body);
    const updated = await storage.updateProvider(Number(req.params.id), input);
    res.json(updated);
  });

  // Services
  app.get(api.services.list.path, async (req, res) => {
    const providerId = req.query.providerId ? Number(req.query.providerId) : undefined;
    const category = req.query.category as string | undefined;
    const services = await storage.getServices(providerId, category);
    res.json(services);
  });

  app.post(api.services.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const input = api.services.create.input.parse(req.body);
    const service = await storage.createService(input);
    res.status(201).json(service);
  });

  // Leads
  app.get(api.leads.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const role = (req.user as any).role;
    const userId = (req.user as any).id;
    const leads = await storage.getLeads(role, userId);
    res.json(leads);
  });

  app.post(api.leads.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const input = api.leads.create.input.parse(req.body);
    const lead = await storage.createLead(input);
    
    // Auto assignment logic (simplified)
    // If we have available providers, pick one?
    // For now, leave unassigned for Admin manual assignment unless specified.
    
    res.status(201).json(lead);
  });

  app.post(api.leads.assign.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    // Check if admin
    if ((req.user as any).role !== 'admin') return res.sendStatus(403);
    
    const { providerId } = api.leads.assign.input.parse(req.body);
    const lead = await storage.updateLead(Number(req.params.id), { providerId, status: "assigned" });
    res.json(lead);
  });

  app.patch(api.leads.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { status } = api.leads.updateStatus.input.parse(req.body);
    const lead = await storage.updateLead(Number(req.params.id), { status });
    res.json(lead);
  });

  // Products & Orders
  app.get(api.products.list.path, async (req, res) => {
    const products = await storage.getProducts();
    res.json(products);
  });

  app.post(api.products.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if ((req.user as any).role !== 'admin') return res.sendStatus(403);
    const input = api.products.create.input.parse(req.body);
    const product = await storage.createProduct(input);
    res.status(201).json(product);
  });

  app.post(api.orders.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { items } = api.orders.create.input.parse(req.body);
    const order = await storage.createOrder((req.user as any).id, items);
    res.status(201).json(order);
  });

  // Seed data endpoint (dev only)
  app.post('/api/seed', async (req, res) => {
    const existing = await storage.getProducts();
    if (existing.length === 0) {
      // Create seed data
      const admin = await storage.createUser({
          username: "admin",
          role: "admin",
          email: "admin@example.com",
          firstName: "Admin",
          lastName: "User"
      });
      
      const providerUser = await storage.createUser({
          username: "provider1",
          role: "provider",
          email: "john@example.com",
          firstName: "John",
          lastName: "Doe"
      });
      
      const providerProfile = await storage.createProvider({
          userId: providerUser.id,
          bio: "Expert CCTV installer with 10 years experience",
          rating: "4.8",
          isAvailable: true,
          subscriptionActive: true
      });

      await storage.createService({
          providerId: providerProfile.id,
          name: "Basic CCTV Installation",
          description: "Installation of up to 4 cameras",
          price: "2000",
          category: "Installation"
      });

      await storage.createService({
          providerId: providerProfile.id,
          name: "Camera Maintenance",
          description: "Cleaning and checking of existing cameras",
          price: "500",
          category: "Maintenance"
      });

      const customerUser = await storage.createUser({
          username: "customer1",
          role: "customer",
          email: "alice@example.com",
          firstName: "Alice",
          lastName: "Smith"
      });

      await storage.createProduct({
          name: "HD CCTV Camera",
          description: "1080p Night Vision Camera",
          price: "5000",
          imageUrl: "https://via.placeholder.com/150"
      });

      await storage.createProduct({
          name: "DVR System 8 Channel",
          description: "Supports 8 cameras with 1TB HDD",
          price: "12000",
          imageUrl: "https://via.placeholder.com/150"
      });
      
      res.json({ message: "Seeded" });
    } else {
      res.json({ message: "Already seeded" });
    }
  });

  return httpServer;
}
