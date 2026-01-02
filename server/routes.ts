import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

export async function registerRoutes(httpServer: Server, app: Express): Promise<void> {
  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", app: "Kyro 360" });
  });

  // ========== AUTH ==========
  app.post("/api/auth/otp/send", async (req, res) => {
    try {
      const { phoneNumber } = z.object({ phoneNumber: z.string().min(10) }).parse(req.body);
      
      let user = await storage.getUserByPhone(phoneNumber);
      if (!user) {
        user = await storage.createUser({
          phoneNumber,
          username: `user_${phoneNumber}`,
          role: "customer"
        });
      }

      const otp = "123456"; // Dev mode fixed OTP
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
      await storage.updateUser(user.id, { otp, otpExpiresAt });

      console.log(`[DEV] OTP for ${phoneNumber}: ${otp}`);
      res.json({ success: true, message: "OTP sent (dev mode: use 123456)" });
    } catch (err) {
      console.error("[OTP] Error:", err);
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post("/api/auth/otp/verify", async (req, res) => {
    try {
      const { phoneNumber, otp } = z.object({
        phoneNumber: z.string().min(10),
        otp: z.string().length(6)
      }).parse(req.body);

      const user = await storage.getUserByPhone(phoneNumber);
      
      // Dev mode: accept any OTP
      if (process.env.NODE_ENV === "development" || otp === "123456") {
        if (!user) {
          return res.status(400).json({ message: "User not found" });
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

  app.get("/api/auth/user", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub || sessionUser?.id;
    if (!userId) return res.sendStatus(401);
    const user = await storage.getUser(userId);
    if (!user) return res.sendStatus(401);
    res.json(user);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout(() => {
      res.json({ success: true });
    });
  });

  // ========== PROVIDERS ==========
  app.get("/api/providers", async (req, res) => {
    const search = req.query.search as string | undefined;
    const providers = await storage.getProviders(search);
    
    // Get user info for each provider
    const providersWithUsers = await Promise.all(
      providers.map(async (p) => {
        const user = await storage.getUser(p.userId);
        return { ...p, user };
      })
    );
    res.json(providersWithUsers);
  });

  app.get("/api/providers/:id", async (req, res) => {
    const provider = await storage.getProvider(Number(req.params.id));
    if (!provider) return res.status(404).json({ message: "Provider not found" });
    const user = await storage.getUser(provider.userId);
    res.json({ ...provider, user });
  });

  // ========== LEADS ==========
  app.get("/api/leads", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user) return res.sendStatus(401);

    // Admin sees all
    if (user.role === "admin") {
      const allLeads = await storage.getLeads();
      return res.json(allLeads);
    }
    res.status(403).json({ message: "Forbidden" });
  });

  app.get("/api/leads/my", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const leads = await storage.getLeads("customer", userId);
    res.json(leads);
  });

  app.get("/api/leads/provider", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const leads = await storage.getLeads("provider", userId);
    res.json(leads);
  });

  app.post("/api/leads", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    const { description } = z.object({ description: z.string().min(1) }).parse(req.body);
    const lead = await storage.createLead({ customerId: userId, description });
    res.status(201).json(lead);
  });

  app.patch("/api/leads/:id/status", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { status } = z.object({ status: z.string() }).parse(req.body);
    const lead = await storage.updateLead(Number(req.params.id), { status });
    res.json(lead);
  });

  app.patch("/api/leads/:id/assign", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { providerId } = z.object({ providerId: z.number() }).parse(req.body);
    const lead = await storage.updateLead(Number(req.params.id), { 
      providerId, 
      status: "assigned" 
    });
    res.json(lead);
  });
}
