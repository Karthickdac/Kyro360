import type { Express, Request, Response, NextFunction } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import session from "express-session";
import connectPg from "connect-pg-simple";
import passport from "passport";
import crypto from "crypto";
import Razorpay from "razorpay";
import multer from "multer";
import path from "path";
import fs from "fs";
import { runEmailIngestion, startEmailIngestionScheduler, startEmailCleanupScheduler } from "./services/emailIngestion";
import { generateQuotationPdf } from "./services/quotationPdf";
import { sendWhatsAppMessage } from "./services/whatsapp";
import { ADMIN_PERMISSIONS } from "@shared/schema";
import { registerObjectStorageRoutes, ObjectStorageService } from "./replit_integrations/object_storage";

// Permission check helper for admin routes
async function checkPermission(userId: string, requiredPermission: string): Promise<boolean> {
  const permissions = await storage.getUserPermissions(userId);
  // Super admins have all permissions
  const userRole = await storage.getUserAdminRole(userId);
  if (userRole?.role.name === "super_admin") return true;
  return permissions.includes(requiredPermission);
}

// Middleware factory for permission-based authorization
function requirePermission(...permissions: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const dbUser = await storage.getUser(user.claims.sub);
    if (!dbUser || dbUser.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    
    // Check if user has any of the required permissions
    const hasPermission = await Promise.all(
      permissions.map(p => checkPermission(user.claims.sub, p))
    );
    
    if (!hasPermission.some(p => p)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    
    next();
  };
}

const uploadsDir = path.join(process.cwd(), "uploads", "aadhaar");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Create recordings directory for VPS local storage
const recordingsDir = path.join(process.cwd(), "uploads", "recordings");
if (!fs.existsSync(recordingsDir)) {
  fs.mkdirSync(recordingsDir, { recursive: true });
}

const aadhaarStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const user = (req as any).user as any;
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_").substring(0, 50);
    const ext = path.extname(sanitizedName);
    cb(null, `aadhaar-${user?.claims?.sub || "anon"}-${uniqueSuffix}${ext}`);
  },
});

const aadhaarUpload = multer({
  storage: aadhaarStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    const allowedExts = [".jpg", ".jpeg", ".png", ".webp", ".pdf"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPEG, PNG, WebP images and PDF files are allowed"));
    }
  },
});

export async function registerRoutes(httpServer: Server, app: Express): Promise<void> {
  // Trust proxy for secure cookies in production (behind Replit's proxy)
  app.set("trust proxy", 1);
  
  // Setup session and passport for phone OTP auth
  const sessionTtl = 30 * 24 * 60 * 60 * 1000; // 30 days
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });

  app.use(session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
    },
  }));

  app.use(passport.initialize());
  app.use(passport.session());

  passport.serializeUser((user: any, cb) => cb(null, user));
  passport.deserializeUser((user: any, cb) => cb(null, user));

  // Helper to check if provider has active subscription
  async function checkProviderSubscription(userId: string): Promise<boolean> {
    const provider = await storage.getProviderByUserId(userId);
    if (!provider) return false;
    const subscription = await storage.getActiveSubscriptionForProvider(provider.id);
    return !!subscription;
  }

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", app: "Kyro 360" });
  });

  // Register object storage routes for file uploads (only on Replit)
  const objectStorageService = new ObjectStorageService();
  if (objectStorageService.isAvailable()) {
    registerObjectStorageRoutes(app);
    console.log("[ObjectStorage] Object storage routes registered");
  } else {
    console.log("[ObjectStorage] Object storage not available - routes skipped");
  }

  // ========== RECORDING UPLOAD ==========
  
  // Check storage availability
  app.get("/api/recordings/storage-status", (_req, res) => {
    res.json({ 
      available: true, // Recording is always available (Replit uses object storage, VPS uses local)
      storageType: objectStorageService.isAvailable() ? "object" : "local"
    });
  });

  // Configure multer for local recording uploads (VPS only)
  const recordingStorage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, recordingsDir);
    },
    filename: (req, _file, cb) => {
      const ticketId = (req.body as any)?.ticketId || "unknown";
      const type = (req.body as any)?.type || "call";
      const timestamp = Date.now();
      cb(null, `recording-${ticketId}-${type}-${timestamp}.webm`);
    },
  });
  
  const recordingUpload = multer({
    storage: recordingStorage,
    limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max
    fileFilter: (_req, file, cb) => {
      const allowedMimes = ["video/webm", "audio/webm", "video/mp4", "audio/mp4"];
      if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error("Only WebM and MP4 recordings are allowed"));
      }
    },
  });

  // Serve local recordings (VPS only) - use sendFile for individual file access
  app.get("/api/recordings/files/:filename", async (req, res) => {
    try {
      // Verify user is authenticated admin
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const sessionUser = req.user as any;
      const userId = sessionUser.claims?.sub;
      const dbUser = await storage.getUser(userId);
      if (!dbUser || dbUser.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      const { filename } = req.params;
      // Sanitize filename to prevent path traversal
      const sanitizedFilename = path.basename(filename);
      const filePath = path.join(recordingsDir, sanitizedFilename);
      
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "Recording not found" });
      }
      
      res.sendFile(filePath);
    } catch (error) {
      console.error("[Recording] Error serving file:", error);
      res.status(500).json({ message: "Failed to serve recording" });
    }
  });

  // Get presigned URL for recording upload (Replit) or upload endpoint info (VPS)
  app.post("/api/recordings/request-url", async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const sessionUser = req.user as any;
      const userId = sessionUser.claims?.sub;
      
      // Validate input
      const schema = z.object({
        ticketId: z.number().or(z.string().transform(v => parseInt(v))),
        type: z.enum(["call", "screen"]),
        contentType: z.string().optional(),
      });
      
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }
      
      const { ticketId, type } = parsed.data;
      
      // Verify user is admin
      const dbUser = await storage.getUser(userId);
      if (!dbUser || dbUser.role !== "admin") {
        return res.status(403).json({ message: "Only admins can upload recordings" });
      }
      
      // Verify ticket exists and is in progress
      const ticket = await storage.getSupportTicket(ticketId);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      if (ticket.status !== "in_progress") {
        return res.status(400).json({ message: "Can only record in-progress sessions" });
      }
      
      // Verify admin is assigned to this ticket OR is super admin
      const userRole = await storage.getUserAdminRole(userId);
      const isSuperAdmin = userRole?.role.name === "super_admin";
      
      if (!isSuperAdmin && ticket.assignedTo !== userId) {
        return res.status(403).json({ message: "Not authorized for this ticket" });
      }

      // Check if using Replit object storage or local storage
      if (objectStorageService.isAvailable()) {
        // Replit: Use object storage with presigned URL
        const uploadURL = await objectStorageService.getObjectEntityUploadURL();
        const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);
        res.json({
          uploadURL,
          objectPath,
          storageType: "object",
          metadata: { ticketId, type },
        });
      } else {
        // VPS: Use local file upload endpoint
        res.json({
          uploadURL: "/api/recordings/upload-local",
          storageType: "local",
          metadata: { ticketId, type },
        });
      }
    } catch (error) {
      console.error("[Recording] Error generating upload URL:", error);
      res.status(500).json({ message: "Failed to generate upload URL" });
    }
  });

  // Local file upload endpoint for VPS
  app.post("/api/recordings/upload-local", recordingUpload.single("recording"), async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const sessionUser = req.user as any;
      const userId = sessionUser.claims?.sub;
      
      // Verify user is admin
      const dbUser = await storage.getUser(userId);
      if (!dbUser || dbUser.role !== "admin") {
        return res.status(403).json({ message: "Only admins can upload recordings" });
      }
      
      if (!req.file) {
        return res.status(400).json({ message: "No recording file provided" });
      }

      const ticketId = parseInt(req.body.ticketId);
      const type = req.body.type;
      
      // Verify ticket exists and is in progress
      const ticket = await storage.getSupportTicket(ticketId);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      // Return the local file path
      const localPath = `/api/recordings/files/${req.file.filename}`;
      console.log(`[Recording] Local file saved: ${localPath}`);
      
      res.json({
        success: true,
        objectPath: localPath,
        filename: req.file.filename,
        type,
      });
    } catch (error) {
      console.error("[Recording] Local upload error:", error);
      res.status(500).json({ message: "Failed to upload recording" });
    }
  });

  // Save recording info to ticket after upload (admin only)
  app.post("/api/recordings/complete", async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const sessionUser = req.user as any;
      const userId = sessionUser.claims?.sub;
      
      // Validate input
      const schema = z.object({
        ticketId: z.number().or(z.string().transform(v => parseInt(v))),
        recordingUrl: z.string().optional(),
        screenRecordingUrl: z.string().optional(),
        duration: z.number().optional(),
        storageType: z.enum(["object", "local"]).optional(),
      });
      
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input", errors: parsed.error.errors });
      }
      
      const { ticketId, recordingUrl, screenRecordingUrl, duration, storageType } = parsed.data;
      
      // Verify user is admin
      const dbUser = await storage.getUser(userId);
      if (!dbUser || dbUser.role !== "admin") {
        return res.status(403).json({ message: "Only admins can save recordings" });
      }
      
      // Verify ticket exists and is in_progress (recordings can only be saved during active session)
      const ticket = await storage.getSupportTicket(ticketId);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      if (ticket.status !== "in_progress") {
        return res.status(400).json({ message: "Can only save recordings for in-progress sessions" });
      }
      
      // Verify admin is assigned to this ticket OR is super admin
      const userRole = await storage.getUserAdminRole(userId);
      const isSuperAdmin = userRole?.role.name === "super_admin";
      
      if (!isSuperAdmin && ticket.assignedTo !== userId) {
        return res.status(403).json({ message: "Not authorized for this ticket" });
      }

      const updateData: any = {};
      // For object storage, prefix with /objects/. For local, URL is already complete
      if (recordingUrl) {
        updateData.recordingUrl = storageType === "local" ? recordingUrl : `/objects/${recordingUrl}`;
      }
      if (screenRecordingUrl) {
        updateData.screenRecordingUrl = storageType === "local" ? screenRecordingUrl : `/objects/${screenRecordingUrl}`;
      }
      if (duration) updateData.recordingDuration = duration;

      await storage.updateSupportTicket(ticketId, updateData);
      res.json({ success: true });
    } catch (error) {
      console.error("[Recording] Error saving recording info:", error);
      res.status(500).json({ message: "Failed to save recording info" });
    }
  });

  // ========== AUTH ==========
  app.post("/api/auth/otp/send", async (req, res) => {
    try {
      console.log("[OTP Debug] Request body:", JSON.stringify(req.body));
      const { phoneNumber } = z.object({ phoneNumber: z.string().min(10) }).parse(req.body);
      
      let user = await storage.getUserByPhone(phoneNumber);
      const isNewUser = !user;

      // Get OTP settings from database
      const otpSettings = await storage.getSystemSettings("otp");
      const adminFixedOtp = otpSettings.find(s => s.settingKey === "admin_fixed_otp")?.settingValue;
      const expiryMinutes = parseInt(otpSettings.find(s => s.settingKey === "expiry_minutes")?.settingValue || "10", 10);
      const otpChannel = otpSettings.find(s => s.settingKey === "channel")?.settingValue || "whatsapp";

      // Always generate and send random OTP to all users
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);
      
      console.log(`[OTP Send] Phone: ${phoneNumber}, Role: ${user?.role || 'new_user'}, GeneratedOTP: ${otp}`);
      
      if (user) {
        await storage.updateUser(user.id, { otp, otpExpiresAt });
      } else {
        user = await storage.createUser({
          phoneNumber,
          username: `user_${phoneNumber}`,
          role: "customer",
          otp,
          otpExpiresAt,
          isRegistered: "false"
        });
      }

      // Send OTP with auto-fallback: SMS primary → WhatsApp secondary
      const { sendOTP: sendOtpViaWhatsApp } = await import("./services/whatsapp");
      const { sendOtpViaSms } = await import("./services/sms");
      
      let whatsappSent = false;
      let smsSent = false;
      const deliveryMethods: string[] = [];
      
      // Auto-fallback logic: SMS is always primary, WhatsApp is always fallback
      // For "sms" channel: try SMS first, fallback to WhatsApp if SMS fails
      // For "whatsapp" channel: try WhatsApp only
      // For "both" channel: try SMS first, fallback to WhatsApp if SMS fails
      
      if (otpChannel === "sms" || otpChannel === "both") {
        // Try SMS first (primary)
        smsSent = await sendOtpViaSms(phoneNumber, otp, expiryMinutes);
        if (smsSent) {
          deliveryMethods.push("SMS");
        } else {
          // SMS failed, try WhatsApp as fallback
          console.log(`[OTP] SMS failed for ${phoneNumber}, trying WhatsApp fallback...`);
          whatsappSent = await sendOtpViaWhatsApp(phoneNumber, otp, expiryMinutes);
          if (whatsappSent) deliveryMethods.push("WhatsApp (fallback)");
        }
      } else if (otpChannel === "whatsapp") {
        // WhatsApp only channel
        whatsappSent = await sendOtpViaWhatsApp(phoneNumber, otp, expiryMinutes);
        if (whatsappSent) deliveryMethods.push("WhatsApp");
      }
      
      const sent = whatsappSent || smsSent;
      const methodsUsed = deliveryMethods.length > 0 ? deliveryMethods.join(" and ") : null;
      
      console.log(`[OTP] OTP for ${phoneNumber}: ${otp}, Channel: ${otpChannel}, WhatsApp: ${whatsappSent}, SMS: ${smsSent}`);
      
      // Log delivery status
      if (!sent) {
        console.log(`[OTP] Both SMS and WhatsApp failed for ${phoneNumber}`);
      }
      
      res.json({ 
        success: true, 
        isNewUser, 
        message: sent ? `OTP sent via ${methodsUsed}` : `OTP delivery failed. Please contact support.`,
        channel: otpChannel,
        fallbackUsed: !sent
      });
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
      
      if (!user) {
        return res.status(400).json({ message: "User not found. Please request OTP first." });
      }

      // Get admin fixed OTP from system settings (works as fallback for all users)
      const otpSettings = await storage.getSystemSettings("otp");
      const adminFixedOtp = otpSettings.find(s => s.settingKey === "admin_fixed_otp")?.settingValue;
      
      // Check if OTP matches: stored OTP, OR admin fixed OTP (fallback for all users)
      const isDefaultOtp = adminFixedOtp && otp === adminFixedOtp;
      const isValidOtp = user.otp === otp || isDefaultOtp;
      
      console.log(`[OTP Verify] Phone: ${phoneNumber}, Role: ${user.role}, StoredOTP: ${user.otp}, EnteredOTP: ${otp}, IsDefaultOtp: ${isDefaultOtp}, IsValid: ${isValidOtp}`);
      
      // Check expiry only for non-default OTP
      if (!isValidOtp || (!isDefaultOtp && (!user.otpExpiresAt || user.otpExpiresAt < new Date()))) {
        return res.status(400).json({ message: "Invalid or expired OTP" });
      }
      
      if (isDefaultOtp) {
        console.log(`[OTP] User ${phoneNumber} logged in using default OTP`);
      }

      await storage.updateUser(user.id, { otp: null, otpExpiresAt: null });

      if (user.isRegistered !== "true") {
        return res.json({ needsRegistration: true, phoneNumber, userId: user.id });
      }

      req.login({ claims: { sub: user.id } }, (err) => {
        if (err) return res.status(500).json({ message: "Login failed" });
        res.json(user);
      });
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const schema = z.object({
        phoneNumber: z.string().min(10),
        userType: z.enum(["customer", "provider"]),
        fullName: z.string().min(1),
        email: z.string().email(),
        dob: z.string(),
        address: z.string().optional(),
        district: z.string(),
        city: z.string(),
        pinCode: z.string(),
        shopName: z.string().optional(),
        shopAddress: z.string().optional(),
        shopContact: z.string().optional(),
        shopPhoto: z.string().optional(),
        serviceTypes: z.array(z.string()).optional(),
        partnerId: z.string().optional(),
      });

      const data = schema.parse(req.body);
      
      let referredByProviderId: string | null = null;
      if (data.userType === "customer" && data.partnerId) {
        try {
          // Partner ID is the partner's mobile number - look up provider by phone
          const partnerUser = await storage.getUserByPhone(data.partnerId);
          if (!partnerUser || partnerUser.role !== "provider") {
            return res.status(400).json({ message: "Invalid Partner ID. No partner found with this mobile number." });
          }
          const provider = await storage.getProviderByUserId(partnerUser.id);
          if (provider) {
            referredByProviderId = String(provider.id);
          } else {
            return res.status(400).json({ message: "Invalid Partner ID. Partner profile not found." });
          }
        } catch (err) {
          console.error("[Register] Partner lookup error:", err);
          return res.status(400).json({ message: "Invalid Partner ID. Please check and try again." });
        }
      }
      
      let user = await storage.getUserByPhone(data.phoneNumber);
      
      if (!user) {
        user = await storage.createUser({
          phoneNumber: data.phoneNumber,
          username: `user_${data.phoneNumber}`,
          role: data.userType,
          fullName: data.fullName,
          email: data.email,
          dob: data.dob,
          address: data.address || "",
          district: data.district,
          city: data.city,
          pinCode: data.pinCode,
          isRegistered: "true",
          referredByProviderId,
        });
      } else {
        await storage.updateUser(user.id, {
          role: data.userType,
          fullName: data.fullName,
          email: data.email,
          dob: data.dob,
          address: data.address || "",
          district: data.district,
          city: data.city,
          pinCode: data.pinCode,
          isRegistered: "true",
          referredByProviderId,
        });
        user = await storage.getUser(user.id);
      }

      if (data.userType === "provider" && user) {
        const existingProvider = await storage.getProviderByUserId(user.id);
        if (existingProvider) {
          await storage.updateProvider(existingProvider.id, {
            shopName: data.shopName || "",
            shopAddress: data.shopAddress || "",
            shopDistrict: data.district,
            shopCity: data.city,
            shopPinCode: data.pinCode,
            shopContact: data.shopContact || "",
            shopPhoto: data.shopPhoto || "",
            requestTypes: data.serviceTypes || [],
          });
        } else {
          await storage.createProvider({
            userId: user.id,
            shopName: data.shopName || "",
            shopAddress: data.shopAddress || "",
            shopDistrict: data.district,
            shopCity: data.city,
            shopPinCode: data.pinCode,
            shopContact: data.shopContact || "",
            shopPhoto: data.shopPhoto || "",
            requestTypes: data.serviceTypes || [],
          });
        }
      }

      req.login({ claims: { sub: user!.id } }, (err) => {
        if (err) return res.status(500).json({ message: "Registration failed" });
        res.json(user);
      });
    } catch (err) {
      console.error("[Register] Error:", err);
      res.status(400).json({ message: "Invalid registration data" });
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

  // Clean up expired impersonation tokens every minute
  setInterval(() => {
    storage.cleanupImpersonationTokens().catch(() => {});
  }, 60000);

  // Admin impersonation - generate a one-time token for incognito login
  app.post("/api/admin/impersonate", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const sessionUser = req.user as any;
    const adminUserId = sessionUser?.claims?.sub;
    if (!adminUserId) return res.sendStatus(401);
    
    // Verify current user is admin
    const adminUser = await storage.getUser(adminUserId);
    if (!adminUser || adminUser.role !== "admin") {
      return res.status(403).json({ message: "Only admins can impersonate users" });
    }
    
    const { userId } = z.object({ userId: z.string() }).parse(req.body);
    
    // Get the target user
    const targetUser = await storage.getUser(userId);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // Cannot impersonate another admin
    if (targetUser.role === "admin") {
      return res.status(403).json({ message: "Cannot impersonate admin users" });
    }
    
    // Log the impersonation for audit purposes
    console.log(`[Impersonate] Admin ${adminUser.fullName || adminUser.phoneNumber} (${adminUserId}) generated token for ${targetUser.fullName || targetUser.phoneNumber} (${userId})`);
    
    // Generate a one-time token
    const token = crypto.randomUUID();
    await storage.setImpersonationToken(token, {
      userId: targetUser.id,
      role: targetUser.role,
      expiresAt: Date.now() + 30 * 60 * 1000, // 30 minutes
    });
    
    res.json({ 
      success: true, 
      token,
      user: targetUser,
      message: `Token generated for ${targetUser.fullName || targetUser.phoneNumber}`
    });
  });

  // Token-based login for impersonation (for incognito windows)
  app.get("/api/auth/impersonate-login/:token", async (req, res) => {
    const { token } = req.params;
    
    const tokenData = await storage.getImpersonationToken(token);
    if (!tokenData) {
      return res.status(400).send(`
        <html>
          <body style="font-family: system-ui; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0;">
            <div style="text-align: center;">
              <h2>Invalid or Expired Link</h2>
              <p>This login link has expired or already been used.</p>
              <p>Please generate a new link from the admin panel.</p>
            </div>
          </body>
        </html>
      `);
    }
    
    // Delete the token (one-time use)
    await storage.deleteImpersonationToken(token);
    
    // Check if expired
    if (tokenData.expiresAt < Date.now()) {
      return res.status(400).send(`
        <html>
          <body style="font-family: system-ui; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0;">
            <div style="text-align: center;">
              <h2>Link Expired</h2>
              <p>This login link has expired. Please generate a new one.</p>
            </div>
          </body>
        </html>
      `);
    }
    
    const targetUser = await storage.getUser(tokenData.userId);
    if (!targetUser) {
      return res.status(404).send("User not found");
    }
    
    console.log(`[Impersonate] Token login for ${targetUser.fullName || targetUser.phoneNumber} (${tokenData.userId})`);
    
    // Login as the target user
    req.login({ claims: { sub: targetUser.id } }, (err) => {
      if (err) return res.status(500).send("Login failed");
      
      req.session.save((saveErr) => {
        if (saveErr) return res.status(500).send("Session save failed");
        
        // Redirect based on role
        const redirectPath = targetUser.role === "provider" ? "/provider" : "/customer";
        res.redirect(redirectPath);
      });
    });
  });

  // ========== USER PROFILE ==========
  app.patch("/api/users/me", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);
    
    const schema = z.object({
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      fullName: z.string().optional(),
      email: z.string().email().optional().or(z.literal("")),
      dob: z.string().optional(),
      address: z.string().optional(),
      district: z.string().optional(),
      city: z.string().optional(),
      pinCode: z.string().optional(),
    });
    
    const data = schema.parse(req.body);
    const updated = await storage.updateUser(userId, data);
    res.json(updated);
  });

  app.patch("/api/user/profile", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);
    
    const schema = z.object({
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      fullName: z.string().optional(),
      email: z.string().email().optional().or(z.literal("")),
      dob: z.string().optional(),
      address: z.string().optional(),
      district: z.string().optional(),
      city: z.string().optional(),
      pinCode: z.string().optional(),
    });
    
    const data = schema.parse(req.body);
    const updated = await storage.updateUser(userId, data);
    res.json(updated);
  });

  // ========== PROVIDERS ==========
  app.get("/api/providers", async (req, res) => {
    const search = req.query.search as string | undefined;
    const district = req.query.district as string | undefined;
    const city = req.query.city as string | undefined;
    const requestType = req.query.requestType as string | undefined;
    const serviceType = req.query.serviceType as string | undefined;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const result = await storage.getProvidersWithUsers({ search, district, city, requestType, serviceType, page, limit });
    res.json(result);
  });

  app.get("/api/providers/me", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);
    
    const provider = await storage.getProviderByUserId(userId);
    if (!provider) return res.status(404).json({ message: "Provider profile not found" });
    res.json(provider);
  });

  app.patch("/api/providers/me", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);
    
    const provider = await storage.getProviderByUserId(userId);
    if (!provider) return res.status(404).json({ message: "Provider profile not found" });
    
    const schema = z.object({
      requestTypes: z.array(z.string()).optional(),
      shopName: z.string().optional(),
      shopAddress: z.string().optional(),
      shopContact: z.string().optional(),
      gstNumber: z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, "Invalid GSTIN format").optional().nullable().or(z.literal("")),
      shopDistrict: z.string().optional(),
      shopCity: z.string().optional(),
      shopPinCode: z.string().optional(),
    });
    
    const data = schema.parse(req.body);

    if (data.shopContact) {
      const existingUser = await storage.getUserByPhone(data.shopContact);
      if (existingUser && existingUser.id !== provider.userId) {
        return res.status(400).json({ message: "This mobile number is already registered with another user" });
      }
      const existingProvider = await storage.getProviderByShopContact(data.shopContact);
      if (existingProvider && existingProvider.id !== provider.id) {
        return res.status(400).json({ message: "This mobile number is already registered with another partner" });
      }
    }

    const updated = await storage.updateProvider(provider.id, data);
    res.json(updated);
  });

  app.get("/api/providers/:id", async (req, res) => {
    const provider = await storage.getProvider(Number(req.params.id));
    if (!provider) return res.status(404).json({ message: "Provider not found" });
    const user = await storage.getUser(provider.userId);
    res.json({ ...provider, user });
  });

  app.get("/api/providers/:id/reviews", async (req, res) => {
    const providerId = Number(req.params.id);
    const reviews = await storage.getProviderReviews(providerId);
    res.json(reviews);
  });

  app.post("/api/providers/:id/reviews", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const providerId = Number(req.params.id);
    const provider = await storage.getProvider(providerId);
    if (!provider) return res.status(404).json({ message: "Provider not found" });

    const schema = z.object({
      rating: z.number().min(1).max(5),
      comment: z.string().optional(),
    });
    
    const { rating, comment } = schema.parse(req.body);
    const review = await storage.createReview({
      providerId,
      customerId: userId,
      rating,
      comment: comment || null,
    });
    res.status(201).json(review);
  });

  app.post("/api/providers/:id/lead-call", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const providerId = Number(req.params.id);
    const provider = await storage.getProvider(providerId);
    if (!provider) return res.status(404).json({ message: "Provider not found" });

    const schema = z.object({
      description: z.string().optional(),
    });
    
    const { description } = schema.parse(req.body);
    const lead = await storage.createLeadFromCall(
      userId,
      providerId,
      description || "Customer initiated call to provider"
    );
    
    const { sendSmsMessage, getSmsTemplateIds } = await import("./services/sms");
    const smsTemplates = await getSmsTemplateIds();
    
    let partnerPhone = provider?.shopContact;
    if (!partnerPhone && provider?.userId) {
      const providerUser = await storage.getUser(provider.userId);
      partnerPhone = providerUser?.phoneNumber || null;
    }
    if (partnerPhone) {
      const partnerMsg = `Kyro 360: New lead ${lead.id} assigned to you. Customer needs CCTV service. Check your dashboard for details. EYE THIRD`;
      sendSmsMessage(partnerPhone, partnerMsg, smsTemplates.LEAD).catch(err => 
        console.error("[SMS] Partner lead-call notification failed:", err)
      );
    }
    
    const customer = await storage.getUser(userId);
    if (customer?.phoneNumber) {
      const customerMsg = `Kyro 360: Your service request ${lead.id} has been assigned to ${provider?.shopName || 'a partner'}. They will contact you soon. EYE THIRD`;
      sendSmsMessage(customer.phoneNumber, customerMsg, smsTemplates.REQUEST).catch(err => 
        console.error("[SMS] Customer lead-call notification failed:", err)
      );
    }
    
    res.status(201).json(lead);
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
    
    const leadsWithProvider = await Promise.all(leads.map(async (lead) => {
      let providerName: string | null = null;
      let providerPhone: string | null = null;
      let providerNotes: string[] = [];
      let quotationDetails: any = null;
      
      if (lead.providerId) {
        const provider = await storage.getProvider(lead.providerId);
        if (provider) {
          const providerUser = await storage.getUser(provider.userId);
          providerName = provider.shopName || provider.ownerName || providerUser?.fullName || null;
          providerPhone = provider.shopContact || providerUser?.phoneNumber || null;
        }
        
        // Get provider notes (non-internal notes from lead activities)
        const activities = await storage.getLeadActivities(lead.id);
        providerNotes = activities
          .filter(a => a.activityType === 'note' && !a.isInternal && a.notes)
          .map(a => a.notes!)
          .slice(0, 5); // Limit to recent 5 notes
      }
      
      // Get detailed quotation if exists
      const quotation = await storage.getQuotationByLeadId(lead.id);
      if (quotation) {
        const items = await storage.getQuotationItems(quotation.id);
        quotationDetails = {
          id: quotation.id,
          quotationNumber: quotation.quotationNumber,
          subtotal: quotation.subtotal,
          taxAmount: quotation.taxAmount,
          discountAmount: quotation.discountAmount,
          totalAmount: quotation.totalAmount,
          taxRate: quotation.taxRate,
          notes: quotation.notes,
          termsAndConditions: quotation.termsAndConditions,
          validUntil: quotation.validUntil,
          status: quotation.status,
          createdAt: quotation.createdAt,
          items: items.map(item => ({
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: item.unitPrice,
            amount: item.amount,
          })),
        };
      }
      
      return { ...lead, providerName, providerPhone, providerNotes, quotationDetails };
    }));
    
    res.json(leadsWithProvider);
  });

  // Helper function to mask lead data for unsubscribed providers
  const maskLeadForUnsubscribed = (lead: any) => {
    return {
      ...lead,
      // Mask customer phone - show only last 4 digits
      customerPhone: lead.customerPhone ? `XXXX-XXX-${lead.customerPhone.slice(-4)}` : null,
      // Mask customer name - show only first name initial
      customerName: lead.customerName ? `${lead.customerName.charAt(0)}*****` : null,
      // Hide detailed address but keep city/district
      customerAddress: lead.customerAddress ? "Address hidden - Subscribe to view" : null,
      customerPincode: null,
      // Keep city and district visible for location context
      // Mask satisfaction code
      satisfactionCode: lead.satisfactionCode ? "******" : null,
      // Flag to indicate data is masked
      _isMasked: true,
    };
  };

  app.get("/api/leads/provider", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    const provider = await storage.getProviderByUserId(userId);
    if (!provider) return res.status(404).json({ message: "Provider not found" });
    
    const leads = await storage.getLeads("provider", userId);
    
    // If not subscribed, return masked leads
    if (!provider.subscriptionActive) {
      const maskedLeads = leads.map(maskLeadForUnsubscribed);
      return res.json({ 
        leads: maskedLeads, 
        subscriptionRequired: true,
        message: "Subscribe to view full lead details"
      });
    }
    
    // Include quotation details and customer name for each lead
    const leadsWithQuotations = await Promise.all(leads.map(async (lead) => {
      const quotation = await storage.getQuotationByLeadId(lead.id);
      let quotationDetails: any = null;
      if (quotation) {
        const items = await storage.getQuotationItems(quotation.id);
        quotationDetails = {
          id: quotation.id,
          quotationNumber: quotation.quotationNumber,
          subtotal: quotation.subtotal,
          taxAmount: quotation.taxAmount,
          discountAmount: quotation.discountAmount,
          totalAmount: quotation.totalAmount,
          taxRate: quotation.taxRate,
          notes: quotation.notes,
          status: quotation.status,
          createdAt: quotation.createdAt,
          items: items.map(item => ({
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: item.unitPrice,
            amount: item.amount,
          })),
        };
      }
      
      let customerName: string | undefined;
      let customerPhone: string | undefined;
      let customerAddress: string | undefined;
      let customerCity: string | undefined;
      let customerDistrict: string | undefined;
      let customerPinCode: string | undefined;
      let customerEmail: string | undefined;
      if (lead.customerId) {
        const customer = await storage.getUser(lead.customerId);
        if (customer) {
          customerName = customer.fullName || customer.username || undefined;
          customerPhone = customer.phoneNumber || undefined;
          customerAddress = customer.address || undefined;
          customerCity = customer.city || undefined;
          customerDistrict = customer.district || undefined;
          customerPinCode = customer.pinCode || undefined;
          customerEmail = customer.email || undefined;
        }
      }
      
      return { ...lead, quotationDetails, customerName, customerPhone, customerAddress, customerCity, customerDistrict, customerPinCode, customerEmail };
    }));
    
    res.json(leadsWithQuotations);
  });

  app.post("/api/leads", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    const { description } = z.object({ description: z.string().min(1) }).parse(req.body);
    const lead = await storage.createLead({ customerId: userId, description });
    
    // Send push notification to all admins about new lead
    const admins = await storage.getUsersByRole("admin");
    const { sendPushNotification } = await import("./services/pushNotification");
    for (const admin of admins) {
      sendPushNotification(admin.id, {
        title: "New Service Request",
        body: description.slice(0, 100),
        tag: "new-lead",
        url: "/admin/leads",
        data: { type: "lead", leadId: lead.id },
      }).catch(err => console.error("[Push] Admin lead notification failed:", err));
    }
    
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
    
    // Send push notification to assigned provider
    const provider = await storage.getProvider(providerId);
    if (provider?.userId) {
      const { sendPushNotification } = await import("./services/pushNotification");
      sendPushNotification(provider.userId, {
        title: "New Lead Assigned",
        body: lead.description?.slice(0, 100) || "You have been assigned a new service request",
        tag: "lead-assigned",
        url: "/provider/leads",
        data: { type: "lead", leadId: lead.id },
      }).catch(err => console.error("[Push] Provider lead assignment notification failed:", err));
    }
    
    // Send SMS notifications to partner and customer
    const { sendSmsMessage, getSmsTemplateIds } = await import("./services/sms");
    const smsTemplates = await getSmsTemplateIds();
    
    // SMS to Partner
    let partnerPhone = provider?.shopContact;
    if (!partnerPhone && provider?.userId) {
      const providerUser = await storage.getUser(provider.userId);
      partnerPhone = providerUser?.phoneNumber || null;
    }
    if (partnerPhone) {
      const partnerMsg = `Kyro 360: New lead ${lead.id} assigned to you. Customer needs CCTV service. Check your dashboard for details. EYE THIRD`;
      sendSmsMessage(partnerPhone, partnerMsg, smsTemplates.LEAD).catch(err => 
        console.error("[SMS] Partner lead assignment notification failed:", err)
      );
    }
    
    // SMS to Customer
    if (lead.customerId) {
      const customer = await storage.getUser(lead.customerId);
      if (customer?.phoneNumber) {
        const customerMsg = `Kyro 360: Your service request ${lead.id} has been assigned to ${provider?.shopName || 'a partner'}. They will contact you soon. EYE THIRD`;
        sendSmsMessage(customer.phoneNumber, customerMsg, smsTemplates.REQUEST).catch(err => 
          console.error("[SMS] Customer lead assignment notification failed:", err)
        );
      }
    }
    
    res.json(lead);
  });

  app.patch("/api/admin/leads/:id/reassign", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({ 
      providerId: z.number(),
      reason: z.string().min(1, "Reassignment reason is required")
    });
    const { providerId, reason } = schema.parse(req.body);
    
    const leadId = Number(req.params.id);
    const existingLead = await storage.getLead(leadId);
    if (!existingLead) return res.status(404).json({ message: "Lead not found" });

    const lead = await storage.updateLead(leadId, { 
      previousProviderId: existingLead.providerId,
      providerId, 
      status: "assigned",
      reassignmentReason: reason,
      reassignedAt: new Date(),
      updatedAt: new Date()
    });
    
    // Log activity
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "reassignment",
      previousValue: existingLead.providerId?.toString(),
      newValue: providerId.toString(),
      notes: reason,
    });
    
    // Send push notification to newly assigned provider
    const provider = await storage.getProvider(providerId);
    if (provider?.userId) {
      const { sendPushNotification } = await import("./services/pushNotification");
      sendPushNotification(provider.userId, {
        title: "Lead Reassigned to You",
        body: existingLead.description?.slice(0, 100) || "A lead has been reassigned to you",
        tag: "lead-reassigned",
        url: "/provider/leads",
        data: { type: "lead", leadId },
      }).catch(err => console.error("[Push] Provider reassignment notification failed:", err));
    }
    
    // Send SMS notifications to new partner and customer
    const { sendSmsMessage, getSmsTemplateIds } = await import("./services/sms");
    const smsTemplates = await getSmsTemplateIds();
    
    // SMS to New Partner
    let reassignPartnerPhone = provider?.shopContact;
    if (!reassignPartnerPhone && provider?.userId) {
      const providerUser = await storage.getUser(provider.userId);
      reassignPartnerPhone = providerUser?.phoneNumber || null;
    }
    if (reassignPartnerPhone) {
      const partnerMsg = `Kyro 360: New lead ${leadId} assigned to you. Customer needs CCTV service. Check your dashboard for details. EYE THIRD`;
      sendSmsMessage(reassignPartnerPhone, partnerMsg, smsTemplates.LEAD).catch(err => 
        console.error("[SMS] Partner reassignment notification failed:", err)
      );
    }
    
    // SMS to Customer
    if (existingLead.customerId) {
      const customer = await storage.getUser(existingLead.customerId);
      if (customer?.phoneNumber) {
        const customerMsg = `Kyro 360: Your service request ${leadId} has been assigned to ${provider?.shopName || 'a partner'}. They will contact you soon. EYE THIRD`;
        sendSmsMessage(customer.phoneNumber, customerMsg, smsTemplates.REQUEST).catch(err => 
          console.error("[SMS] Customer reassignment notification failed:", err)
        );
      }
    }
    
    res.json(lead);
  });

  // Admin create new lead
  app.post("/api/admin/leads", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      customerName: z.string().min(1, "Customer name is required"),
      customerPhone: z.string().min(10, "Valid phone number required"),
      customerCity: z.string().optional(),
      customerDistrict: z.string().optional(),
      description: z.string().min(1, "Description is required"),
      priority: z.enum(["urgent", "high", "normal", "low"]).default("normal"),
      source: z.string().default("manual"),
      providerId: z.number().optional(),
    });
    
    const data = schema.parse(req.body);
    
    // Find or create customer user by phone
    let customer = await storage.getUserByPhone(data.customerPhone);
    if (!customer) {
      // Create a new customer user
      const customerId = `customer_${data.customerPhone}_${Date.now()}`;
      customer = await storage.createUser({
        id: customerId,
        phoneNumber: data.customerPhone,
        firstName: data.customerName.split(' ')[0] || data.customerName,
        lastName: data.customerName.split(' ').slice(1).join(' ') || '',
        role: "customer",
        city: data.customerCity,
        district: data.customerDistrict,
      });
    }
    
    // Create the lead using admin method
    const lead = await storage.createLeadFromAdmin({
      customerId: customer.id,
      description: data.description,
      priority: data.priority,
      source: data.source,
      providerId: data.providerId,
    });
    
    // Log activity
    await storage.createLeadActivity({
      leadId: lead.id,
      userId,
      activityType: "lead_created",
      notes: `Lead created by admin for ${data.customerName} (${data.customerPhone})`,
    });
    
    // Notify provider if assigned
    if (data.providerId) {
      const provider = await storage.getProvider(data.providerId);
      if (provider?.userId) {
        const { sendPushNotification } = await import("./services/pushNotification");
        sendPushNotification(provider.userId, {
          title: "New Lead Assigned",
          body: data.description.slice(0, 100) || "A new lead has been assigned to you",
          tag: "new-lead",
          url: "/provider/leads",
          data: { type: "lead", leadId: lead.id },
        }).catch(err => console.error("[Push] Provider lead notification failed:", err));
      }
    }
    
    res.status(201).json(lead);
  });

  // Lead Activities
  app.get("/api/leads/:id/activities", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to view lead activities" });
    }
    
    const activities = await storage.getLeadActivities(Number(req.params.id));
    res.json(activities);
  });

  app.post("/api/leads/:id/activities", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to add lead activities" });
    }
    
    const schema = z.object({
      activityType: z.string(),
      notes: z.string().optional(),
      isInternal: z.boolean().optional(),
    });
    const data = schema.parse(req.body);
    
    const activity = await storage.createLeadActivity({
      leadId: Number(req.params.id),
      userId,
      activityType: data.activityType,
      notes: data.notes,
      isInternal: data.isInternal,
    });
    res.status(201).json(activity);
  });

  // Update lead priority
  app.patch("/api/leads/:id/priority", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    const { priority } = z.object({ priority: z.enum(["urgent", "high", "normal", "low"]) }).parse(req.body);
    const leadId = Number(req.params.id);
    const existingLead = await storage.getLead(leadId);
    if (!existingLead) return res.status(404).json({ message: "Lead not found" });
    
    const lead = await storage.updateLead(leadId, { priority, updatedAt: new Date() });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "priority_change",
      previousValue: existingLead.priority,
      newValue: priority,
    });
    
    res.json(lead);
  });

  // Schedule site visit
  app.patch("/api/leads/:id/schedule-visit", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to manage leads" });
    }
    
    const schema = z.object({
      siteVisitScheduledAt: z.string(),
      notes: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const leadId = Number(req.params.id);
    
    const lead = await storage.updateLead(leadId, {
      siteVisitScheduledAt: new Date(data.siteVisitScheduledAt),
      status: "site_visit_scheduled",
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "site_visit_scheduled",
      newValue: data.siteVisitScheduledAt,
      notes: data.notes,
    });
    
    res.json(lead);
  });

  // Complete site visit
  app.patch("/api/leads/:id/complete-visit", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to manage leads" });
    }
    
    const schema = z.object({
      notes: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const leadId = Number(req.params.id);
    
    const lead = await storage.updateLead(leadId, {
      siteVisitCompletedAt: new Date(),
      status: "site_visit_done",
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "site_visit_completed",
      notes: data.notes,
    });
    
    res.json(lead);
  });

  // Send quotation
  app.patch("/api/leads/:id/quotation", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to manage leads" });
    }
    
    const schema = z.object({
      quotationAmount: z.number().positive(),
      quotationNotes: z.string().optional(),
      estimatedCompletionDate: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const leadId = Number(req.params.id);
    
    const lead = await storage.updateLead(leadId, {
      quotationAmount: data.quotationAmount.toString(),
      quotationNotes: data.quotationNotes,
      quotationSentAt: new Date(),
      estimatedCompletionDate: data.estimatedCompletionDate ? new Date(data.estimatedCompletionDate) : undefined,
      status: "quotation_sent",
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "quotation_sent",
      newValue: data.quotationAmount.toString(),
      notes: data.quotationNotes,
    });
    
    res.json(lead);
  });

  // Approve quotation (admin/customer)
  app.patch("/api/leads/:id/approve-quotation", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const leadId = Number(req.params.id);
    
    const lead = await storage.updateLead(leadId, {
      quotationApprovedAt: new Date(),
      status: "quotation_approved",
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "quotation_approved",
    });
    
    res.json(lead);
  });

  // Start work
  app.patch("/api/leads/:id/start-work", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to manage leads" });
    }
    
    const leadId = Number(req.params.id);
    
    const lead = await storage.updateLead(leadId, {
      status: "work_in_progress",
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "work_started",
    });
    
    res.json(lead);
  });

  // Complete work
  app.patch("/api/leads/:id/complete-work", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to manage leads" });
    }
    
    const schema = z.object({
      notes: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const leadId = Number(req.params.id);
    
    // Generate 6-digit satisfaction code
    const satisfactionCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    const lead = await storage.updateLead(leadId, {
      actualCompletionDate: new Date(),
      status: "work_completed",
      satisfactionCode,
      satisfactionCodeSentAt: new Date(),
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "work_completed",
      notes: data.notes,
    });
    
    // Send satisfaction code to customer via WhatsApp
    try {
      const customer = await storage.getUser(lead.customerId);
      if (customer?.phoneNumber) {
        const message = `*Kyro 360 - Work Completed*\n\nYour CCTV service work has been completed!\n\n*Your Satisfaction Code:* ${satisfactionCode}\n\nPlease share this code with the service provider only after you are fully satisfied with the work. This helps us ensure quality service.\n\nThank you for choosing Kyro 360!`;
        await sendWhatsAppMessage(customer.phoneNumber, message);
        console.log(`[Satisfaction Code] Sent to customer ${customer.phoneNumber}`);
      }
    } catch (error) {
      console.error("[Satisfaction Code] Failed to send WhatsApp:", error);
    }
    
    res.json(lead);
  });

  // Request payment
  app.patch("/api/leads/:id/request-payment", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to manage leads" });
    }
    
    const schema = z.object({
      paymentAmount: z.number().positive(),
    });
    const data = schema.parse(req.body);
    const leadId = Number(req.params.id);
    
    const lead = await storage.updateLead(leadId, {
      paymentAmount: data.paymentAmount.toString(),
      status: "payment_pending",
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "payment_requested",
      newValue: data.paymentAmount.toString(),
    });
    
    res.json(lead);
  });

  // Collect payment
  app.patch("/api/leads/:id/collect-payment", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to manage leads" });
    }
    
    const schema = z.object({
      paymentMethod: z.string(),
      notes: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const leadId = Number(req.params.id);
    
    const lead = await storage.updateLead(leadId, {
      paymentMethod: data.paymentMethod,
      paymentCollectedAt: new Date(),
      status: "payment_collected",
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "payment_collected",
      newValue: data.paymentMethod,
      notes: data.notes,
    });
    
    res.json(lead);
  });

  // Request satisfaction code (sends to customer via WhatsApp)
  app.post("/api/leads/:id/request-satisfaction-code", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to manage leads" });
    }
    
    const leadId = Number(req.params.id);
    
    const lead = await storage.getLead(leadId);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    
    const customer = await storage.getUser(lead.customerId);
    if (!customer?.phoneNumber) return res.status(400).json({ message: "Customer phone number not found" });
    
    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    await storage.updateLead(leadId, {
      satisfactionCode: code,
      satisfactionCodeSentAt: new Date(),
      updatedAt: new Date(),
    });
    
    // Send code via WhatsApp
    const { sendWhatsAppMessage } = await import("./services/whatsapp");
    await sendWhatsAppMessage(
      customer.phoneNumber,
      `Your satisfaction code for Lead #${leadId} is: ${code}. Please share this code with the service provider once you are satisfied with the work completed.`
    );
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "satisfaction_code_sent",
      notes: "Satisfaction code sent to customer via WhatsApp",
    });
    
    res.json({ success: true, message: "Satisfaction code sent to customer" });
  });

  // Verify satisfaction code and close lead
  app.post("/api/leads/:id/verify-satisfaction-code", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    // Check subscription for providers
    const user = await storage.getUser(userId);
    if (user?.role === "provider" && !(await checkProviderSubscription(userId))) {
      return res.status(403).json({ message: "Active subscription required to manage leads" });
    }
    
    const schema = z.object({
      code: z.string().length(6),
      customerRating: z.number().min(1).max(5).optional(),
      customerFeedback: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const leadId = Number(req.params.id);
    
    const lead = await storage.getLead(leadId);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    
    if (lead.satisfactionCode !== data.code) {
      return res.status(400).json({ message: "Invalid satisfaction code" });
    }
    
    const updatedLead = await storage.updateLead(leadId, {
      satisfactionCodeVerifiedAt: new Date(),
      customerRating: data.customerRating,
      customerFeedback: data.customerFeedback,
      status: "closed",
      closedAt: new Date(),
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "lead_closed",
      notes: `Customer rating: ${data.customerRating || "N/A"}. Feedback: ${data.customerFeedback || "None"}`,
    });
    
    res.json(updatedLead);
  });

  // Customer submits rating and feedback
  app.post("/api/leads/:id/customer-rating", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    const schema = z.object({
      rating: z.number().min(1).max(5),
      feedback: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const leadId = Number(req.params.id);
    
    const lead = await storage.getLead(leadId);
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    
    // Verify customer owns this lead
    if (lead.customerId !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }
    
    // Lead must have satisfaction code sent (meaning work is done)
    if (!lead.satisfactionCode) {
      return res.status(400).json({ message: "Service not yet completed" });
    }
    
    const updatedLead = await storage.updateLead(leadId, {
      customerRating: data.rating,
      customerFeedback: data.feedback,
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "customer_rating",
      notes: `Rating: ${data.rating}/5. Feedback: ${data.feedback || "None"}`,
    });
    
    res.json(updatedLead);
  });

  // Update lead workflow status (generic)
  app.patch("/api/leads/:id/workflow-status", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    
    const schema = z.object({
      status: z.string(),
      notes: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const leadId = Number(req.params.id);
    
    const existingLead = await storage.getLead(leadId);
    if (!existingLead) return res.status(404).json({ message: "Lead not found" });
    
    const lead = await storage.updateLead(leadId, {
      status: data.status,
      updatedAt: new Date(),
    });
    
    await storage.createLeadActivity({
      leadId,
      userId,
      activityType: "status_change",
      previousValue: existingLead.status,
      newValue: data.status,
      notes: data.notes,
    });
    
    res.json(lead);
  });

  // ========== PRODUCTS & ORDERS ==========
  app.get("/api/products", async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const search = req.query.search as string | undefined;
    const category = req.query.category as string | undefined;
    
    // If no pagination params provided, return all products for backwards compatibility
    if (!req.query.page && !req.query.limit) {
      const products = await storage.getProducts();
      return res.json(products);
    }
    
    const result = await storage.getProductsPaginated(page, limit, search, category);
    res.json(result);
  });

  app.post("/api/orders", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    const isPartner = user?.role === "provider";

    const schema = z.object({
      items: z.array(z.object({
        productId: z.number(),
        quantity: z.number().min(1),
      })).min(1),
    });

    const { items } = schema.parse(req.body);
    const order = await storage.createOrder(userId, items, isPartner);
    res.status(201).json(order);
  });

  // ========== ADMIN PRODUCT MANAGEMENT ==========
  app.post("/api/admin/products", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      name: z.string().min(1),
      description: z.string().nullable().optional(),
      brand: z.string().nullable().optional(),
      category: z.string().nullable().optional(),
      customerPrice: z.number().min(0),
      partnerPrice: z.number().min(0),
      imageUrl: z.string().nullable().optional(),
      inStock: z.boolean().optional(),
    });

    const data = schema.parse(req.body);
    const product = await storage.createProduct(data);
    res.status(201).json(product);
  });

  app.patch("/api/admin/products/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      name: z.string().min(1).optional(),
      description: z.string().nullable().optional(),
      brand: z.string().nullable().optional(),
      category: z.string().nullable().optional(),
      customerPrice: z.number().min(0).optional(),
      partnerPrice: z.number().min(0).optional(),
      imageUrl: z.string().nullable().optional(),
      inStock: z.boolean().optional(),
    });

    const data = schema.parse(req.body);
    const product = await storage.updateProduct(Number(req.params.id), data);
    res.json(product);
  });

  app.delete("/api/admin/products/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    await storage.deleteProduct(Number(req.params.id));
    res.sendStatus(204);
  });

  // ========== PRODUCT CATEGORIES ==========
  app.get("/api/product-categories", async (_req, res) => {
    const categories = await storage.getProductCategories();
    res.json(categories);
  });

  app.post("/api/admin/product-categories", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
    const trimmedName = name.trim();
    if (!trimmedName) return res.status(400).json({ message: "Category name cannot be empty" });
    const category = await storage.createProductCategory(trimmedName);
    res.status(201).json(category);
  });

  app.patch("/api/admin/product-categories/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const { name, isActive } = z.object({ name: z.string().min(1), isActive: z.boolean() }).parse(req.body);
    const trimmedName = name.trim();
    if (!trimmedName) return res.status(400).json({ message: "Category name cannot be empty" });
    const updated = await storage.updateProductCategory(Number(req.params.id), trimmedName, isActive);
    res.json(updated);
  });

  app.delete("/api/admin/product-categories/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    await storage.deleteProductCategory(Number(req.params.id));
    res.sendStatus(204);
  });

  // ========== PRODUCT BRANDS ==========
  app.get("/api/product-brands", async (_req, res) => {
    const brands = await storage.getProductBrands();
    res.json(brands);
  });

  app.post("/api/admin/product-brands", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const { name } = z.object({ name: z.string().min(1) }).parse(req.body);
    const trimmedName = name.trim();
    if (!trimmedName) return res.status(400).json({ message: "Brand name cannot be empty" });
    const brand = await storage.createProductBrand(trimmedName);
    res.status(201).json(brand);
  });

  app.patch("/api/admin/product-brands/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const { name, isActive } = z.object({ name: z.string().min(1), isActive: z.boolean() }).parse(req.body);
    const trimmedName = name.trim();
    if (!trimmedName) return res.status(400).json({ message: "Brand name cannot be empty" });
    const updated = await storage.updateProductBrand(Number(req.params.id), trimmedName, isActive);
    res.json(updated);
  });

  app.delete("/api/admin/product-brands/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    await storage.deleteProductBrand(Number(req.params.id));
    res.sendStatus(204);
  });

  // ========== ADMIN LEADS DETAILED ==========
  app.get("/api/admin/leads/detailed", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const leads = await storage.getLeadsWithDetails();
    res.json(leads);
  });

  // ========== ADMIN DASHBOARD STATS ==========
  app.get("/api/admin/dashboard-stats", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  // ========== ADMIN USER MANAGEMENT ==========
  app.get("/api/admin/customers", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const { search, district, city, page, limit } = req.query;
    const result = await storage.getCustomersWithFilters({
      search: search as string,
      district: district as string,
      city: city as string,
      page: page ? parseInt(page as string) : 1,
      limit: limit ? parseInt(limit as string) : 20,
    });
    res.json(result);
  });

  app.post("/api/admin/customers", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      fullName: z.string().min(1),
      phoneNumber: z.string().min(1),
      email: z.string().optional(),
      city: z.string().optional(),
      district: z.string().optional(),
      address: z.string().optional(),
    });

    const data = schema.parse(req.body);
    const existingUser = await storage.getUserByPhone(data.phoneNumber);
    if (existingUser) {
      return res.status(400).json({ message: "Phone number already registered" });
    }

    const newUser = await storage.createUser({
      id: `admin-created-${Date.now()}`,
      phoneNumber: data.phoneNumber,
      fullName: data.fullName,
      email: data.email || null,
      city: data.city || null,
      district: data.district || null,
      address: data.address || null,
      role: "customer",
    });
    res.json(newUser);
  });

  app.patch("/api/admin/customers/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      fullName: z.string().optional(),
      phoneNumber: z.string().optional(),
      email: z.string().optional(),
      city: z.string().optional(),
      district: z.string().optional(),
      address: z.string().optional(),
    });

    const data = schema.parse(req.body);

    if (data.phoneNumber) {
      const existingUser = await storage.getUserByPhone(data.phoneNumber);
      if (existingUser && existingUser.id !== req.params.id) {
        return res.status(400).json({ message: "This mobile number is already registered with another customer or partner" });
      }
      const existingProvider = await storage.getProviderByShopContact(data.phoneNumber);
      if (existingProvider) {
        return res.status(400).json({ message: "This mobile number is already registered with a partner" });
      }
    }

    const customer = await storage.updateUser(req.params.id, data);
    res.json(customer);
  });

  app.delete("/api/admin/customers/:id", requirePermission(ADMIN_PERMISSIONS.CUSTOMERS_MANAGE), async (req, res) => {
    const customerId = req.params.id;
    const customer = await storage.getUser(customerId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }
    if (customer.role !== "customer") {
      return res.status(400).json({ message: "Can only delete customers" });
    }

    // Check if customer can be deleted (no dependent records)
    const { canDelete, reason } = await storage.canDeleteUser(customerId);
    if (!canDelete) {
      return res.status(400).json({ message: `Cannot delete customer: ${reason}` });
    }

    await storage.deleteUser(customerId);
    res.json({ success: true, message: "Customer deleted successfully" });
  });

  app.post("/api/admin/customers/:id/upgrade-to-partner", requirePermission(ADMIN_PERMISSIONS.CUSTOMERS_MANAGE, ADMIN_PERMISSIONS.PARTNERS_MANAGE), async (req, res) => {
    try {
      const customerId = req.params.id;
      const provider = await storage.upgradeCustomerToPartner(customerId);
      res.json({ success: true, message: "Customer upgraded to partner", provider });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to upgrade customer" });
    }
  });

  app.get("/api/admin/partners", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const search = req.query.search as string | undefined;
    const district = req.query.district as string | undefined;
    const city = req.query.city as string | undefined;
    const status = req.query.status as string | undefined;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    
    const result = await storage.getPartnersWithFilters({ search, district, city, status, page, limit });
    res.json(result);
  });

  app.post("/api/admin/partners", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      shopName: z.string().min(1),
      ownerName: z.string().optional(),
      shopContact: z.string().min(1),
      shopCity: z.string().optional(),
      shopDistrict: z.string().optional(),
      shopAddress: z.string().optional(),
      isVerified: z.boolean().optional(),
    });

    const data = schema.parse(req.body);
    
    const existingUser = await storage.getUserByPhone(data.shopContact);
    let providerUser;
    if (existingUser) {
      await storage.updateUser(existingUser.id, { role: "provider" });
      providerUser = existingUser;
    } else {
      providerUser = await storage.createUser({
        id: `admin-partner-${Date.now()}`,
        phoneNumber: data.shopContact,
        fullName: data.ownerName || data.shopName,
        role: "provider",
      });
    }

    const newPartner = await storage.createProvider({
      userId: providerUser.id,
      shopName: data.shopName,
      ownerName: data.ownerName || null,
      shopContact: data.shopContact,
      shopCity: data.shopCity || null,
      shopDistrict: data.shopDistrict || null,
      shopAddress: data.shopAddress || null,
      isVerified: data.isVerified || false,
    });
    res.json(newPartner);
  });

  app.patch("/api/admin/partners/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      shopName: z.string().optional(),
      ownerName: z.string().optional(),
      shopContact: z.string().optional(),
      shopCity: z.string().optional(),
      shopDistrict: z.string().optional(),
      shopAddress: z.string().optional(),
      isVerified: z.boolean().optional(),
      isAvailable: z.boolean().optional(),
    });

    const data = schema.parse(req.body);

    if (data.shopContact) {
      const targetPartner = await storage.getProvider(Number(req.params.id));
      const existingUser = await storage.getUserByPhone(data.shopContact);
      if (existingUser && (!targetPartner || existingUser.id !== targetPartner.userId)) {
        return res.status(400).json({ message: "This mobile number is already registered with another user" });
      }
      const existingProvider = await storage.getProviderByShopContact(data.shopContact);
      if (existingProvider && existingProvider.id !== Number(req.params.id)) {
        return res.status(400).json({ message: "This mobile number is already registered with another partner" });
      }
    }

    const partner = await storage.updateProvider(Number(req.params.id), data);
    res.json(partner);
  });

  app.delete("/api/admin/partners/:id", requirePermission(ADMIN_PERMISSIONS.PARTNERS_MANAGE), async (req, res) => {
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;

    const partnerId = Number(req.params.id);
    const provider = await storage.getProvider(partnerId);
    if (!provider) {
      return res.status(404).json({ message: "Partner not found" });
    }

    const { reason } = req.body || {};
    if (!reason || typeof reason !== "string" || reason.trim().length === 0) {
      return res.status(400).json({ message: "Deletion reason is required" });
    }

    await storage.deleteProvider(partnerId);

    if (provider.userId) {
      await storage.updateUser(provider.userId, { role: "customer" });
    }

    await storage.createAuditLog({
      action: "delete",
      entityType: "partner",
      entityId: partnerId,
      entityName: provider.shopName || `Partner #${partnerId}`,
      reason: reason.trim(),
      performedBy: userId,
      metadata: { ownerName: provider.ownerName, shopDistrict: provider.shopDistrict },
    });

    console.log(`[ADMIN] Partner #${partnerId} (${provider.shopName}) deleted by admin ${userId}. Reason: ${reason.trim()}`);
    res.json({ success: true, message: "Partner deleted successfully" });
  });

  app.delete("/api/admin/leads/:id", requirePermission(ADMIN_PERMISSIONS.LEADS_MANAGE), async (req, res) => {
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;

    const leadId = Number(req.params.id);
    const lead = await storage.getLead(leadId);
    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    const { reason } = req.body || {};
    if (!reason || typeof reason !== "string" || reason.trim().length === 0) {
      return res.status(400).json({ message: "Deletion reason is required" });
    }

    await storage.deleteLead(leadId);

    await storage.createAuditLog({
      action: "delete",
      entityType: "lead",
      entityId: leadId,
      entityName: `Lead #${leadId}`,
      reason: reason.trim(),
      performedBy: userId,
      metadata: { customerId: lead.customerId, status: lead.status, district: lead.district },
    });

    console.log(`[ADMIN] Lead #${leadId} deleted by admin ${userId}. Reason: ${reason.trim()}`);
    res.json({ success: true, message: "Lead deleted successfully" });
  });

  // ========== ADMIN ORDER MANAGEMENT ==========
  app.get("/api/admin/orders", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const orders = await storage.getAllOrders();
    res.json(orders);
  });

  app.get("/api/admin/orders/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const order = await storage.getOrderWithItems(Number(req.params.id));
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  });

  app.patch("/api/admin/orders/:id/status", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const { status } = z.object({ status: z.string() }).parse(req.body);
    const order = await storage.updateOrderStatus(Number(req.params.id), status);
    res.json(order);
  });

  app.patch("/api/admin/orders/:id/payment", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      paymentStatus: z.string(),
      paymentMethod: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const order = await storage.updateOrderPayment(Number(req.params.id), data);
    res.json(order);
  });

  // ========== ADMIN SUBSCRIPTION PLAN MANAGEMENT ==========
  app.get("/api/admin/subscription-plans", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const plans = await storage.getSubscriptionPlans();
    res.json(plans);
  });

  app.post("/api/admin/subscription-plans", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      name: z.string().min(1),
      description: z.string().optional().nullable(),
      priceInr: z.string(),
      billingPeriod: z.enum(["monthly", "quarterly", "yearly"]),
      durationDays: z.number().min(1),
      leadLimit: z.number().optional().nullable(),
      messageAccess: z.boolean().optional(),
      isActive: z.boolean().optional(),
    });

    const data = schema.parse(req.body);
    const plan = await storage.createSubscriptionPlan(data);
    res.json(plan);
  });

  app.patch("/api/admin/subscription-plans/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      name: z.string().min(1).optional(),
      description: z.string().optional().nullable(),
      priceInr: z.string().optional(),
      billingPeriod: z.enum(["monthly", "quarterly", "yearly"]).optional(),
      durationDays: z.number().min(1).optional(),
      leadLimit: z.number().optional().nullable(),
      messageAccess: z.boolean().optional(),
      isActive: z.boolean().optional(),
    });

    const data = schema.parse(req.body);
    const plan = await storage.updateSubscriptionPlan(Number(req.params.id), data);
    res.json(plan);
  });

  app.delete("/api/admin/subscription-plans/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    await storage.deleteSubscriptionPlan(Number(req.params.id));
    res.json({ success: true });
  });

  app.get("/api/admin/partner-subscriptions", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const subscriptions = await storage.getAllPartnerSubscriptions();
    res.json(subscriptions);
  });

  app.post("/api/admin/partner-subscriptions", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const schema = z.object({
      providerId: z.number(),
      planId: z.number(),
      durationDays: z.number().optional(),
      paymentReference: z.string().optional(),
    });

    const data = schema.parse(req.body);
    const plan = await storage.getSubscriptionPlan(data.planId);
    if (!plan) return res.status(404).json({ message: "Plan not found" });

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + (data.durationDays || plan.durationDays));

    const subscription = await storage.createPartnerSubscription({
      providerId: data.providerId,
      planId: data.planId,
      endDate,
      status: "active",
      paymentReference: data.paymentReference || null,
    });
    res.json(subscription);
  });

  app.patch("/api/admin/partner-subscriptions/:id/cancel", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const { reason } = z.object({ reason: z.string().min(1) }).parse(req.body);
    const subscription = await storage.cancelPartnerSubscription(Number(req.params.id), reason);
    res.json(subscription);
  });

  // ========== PROVIDER SUBSCRIPTION ==========
  app.get("/api/subscription-plans", async (req, res) => {
    const plans = await storage.getSubscriptionPlans(true);
    res.json(plans);
  });

  app.get("/api/provider/subscription", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (!user || user.role !== "provider") return res.status(403).json({ message: "Provider access required" });

    const provider = await storage.getProviderByUserId(userId);
    if (!provider) return res.status(404).json({ message: "Provider profile not found" });

    const activeSubscription = await storage.getActiveSubscriptionForProvider(provider.id);
    const allSubscriptions = await storage.getProviderSubscriptions(provider.id);
    
    res.json({
      active: activeSubscription || null,
      history: allSubscriptions,
    });
  });

  app.get("/api/provider/subscription/status", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (!user || user.role !== "provider") return res.status(403).json({ message: "Provider access required" });

    const provider = await storage.getProviderByUserId(userId);
    if (!provider) return res.status(404).json({ message: "Provider profile not found" });

    const activeSubscription = await storage.getActiveSubscriptionForProvider(provider.id);
    
    res.json({
      hasActiveSubscription: !!activeSubscription,
      subscription: activeSubscription || null,
      canAccessLeads: !!activeSubscription,
      canAccessMessages: activeSubscription ? activeSubscription.plan.messageAccess : false,
      leadLimit: activeSubscription?.plan.leadLimit || null,
    });
  });

  // ========== CONVERSATIONS & MESSAGES ==========
  app.post("/api/conversations", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (!user || user.role !== "customer") {
      return res.status(403).json({ message: "Only customers can initiate conversations" });
    }

    const { providerId } = z.object({ providerId: z.number() }).parse(req.body);
    const provider = await storage.getProvider(providerId);
    if (!provider) return res.status(404).json({ message: "Provider not found" });

    const conversation = await storage.getOrCreateConversation(userId, providerId);
    res.json(conversation);
  });

  app.get("/api/conversations", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (user?.role === "provider") {
      const provider = await storage.getProviderByUserId(userId);
      if (provider && !provider.subscriptionActive) {
        return res.status(403).json({ 
          message: "Active subscription required to access messages",
          subscriptionRequired: true 
        });
      }
    }

    const conversations = await storage.getUserConversations(userId);
    res.json(conversations);
  });

  app.get("/api/conversations/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const conversationId = Number(req.params.id);
    const conversation = await storage.getConversation(conversationId);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });

    const provider = await storage.getProviderByUserId(userId);
    const isParticipant = conversation.customerId === userId || 
                          (provider && conversation.providerId === provider.id);
    if (!isParticipant) return res.status(403).json({ message: "Forbidden" });

    res.json(conversation);
  });

  app.get("/api/conversations/:id/messages", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const conversationId = Number(req.params.id);
    const conversation = await storage.getConversation(conversationId);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });

    const provider = await storage.getProviderByUserId(userId);
    const isParticipant = conversation.customerId === userId || 
                          (provider && conversation.providerId === provider.id);
    if (!isParticipant) return res.status(403).json({ message: "Forbidden" });

    await storage.markMessagesAsRead(conversationId, userId);
    const messages = await storage.getConversationMessages(conversationId);
    res.json(messages);
  });

  app.post("/api/conversations/:id/messages", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const conversationId = Number(req.params.id);
    const conversation = await storage.getConversation(conversationId);
    if (!conversation) return res.status(404).json({ message: "Conversation not found" });

    const provider = await storage.getProviderByUserId(userId);
    const isParticipant = conversation.customerId === userId || 
                          (provider && conversation.providerId === provider.id);
    if (!isParticipant) return res.status(403).json({ message: "Forbidden" });

    const { content } = z.object({ content: z.string().min(1) }).parse(req.body);
    const message = await storage.createMessage({
      conversationId,
      senderId: userId,
      content,
    });
    
    // Send push notification to the recipient
    const { sendPushNotification } = await import("./services/pushNotification");
    const sender = await storage.getUser(userId);
    const senderName = sender?.firstName || sender?.fullName || "Someone";
    
    // Determine recipient based on who sent the message
    let recipientId: string | null = null;
    let recipientUrl = "/customer/messages";
    
    if (provider && conversation.providerId === provider.id) {
      // Provider is sending, customer is recipient
      recipientId = conversation.customerId;
      recipientUrl = "/customer/messages";
    } else {
      // Customer is sending, provider is recipient
      const convProvider = await storage.getProvider(conversation.providerId);
      if (convProvider?.userId) {
        recipientId = convProvider.userId;
        recipientUrl = "/provider/messages";
      }
    }
    
    if (recipientId) {
      sendPushNotification(recipientId, {
        title: `New message from ${senderName}`,
        body: content.slice(0, 100),
        tag: `message-${conversationId}`,
        url: recipientUrl,
        data: { type: "message", conversationId },
      }).catch(err => console.error("[Push] Message notification failed:", err));
    }
    
    res.status(201).json(message);
  });

  // ========== CART ==========
  app.get("/api/cart", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const items = await storage.getCartItems(userId);
    res.json(items);
  });

  app.post("/api/cart", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const { productId, quantity } = z.object({
      productId: z.number(),
      quantity: z.number().min(1).default(1),
    }).parse(req.body);

    const item = await storage.addToCart(userId, productId, quantity);
    res.status(201).json(item);
  });

  app.patch("/api/cart/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const { quantity } = z.object({ quantity: z.number().min(1) }).parse(req.body);
    const item = await storage.updateCartItemQuantity(Number(req.params.id), quantity);
    res.json(item);
  });

  app.delete("/api/cart/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    await storage.removeFromCart(Number(req.params.id));
    res.sendStatus(204);
  });

  app.delete("/api/cart", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    await storage.clearCart(userId);
    res.sendStatus(204);
  });

  // ========== CHECKOUT & PAYMENT ==========
  app.get("/api/orders", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const orders = await storage.getUserOrdersWithItems(userId);
    res.json(orders);
  });

  app.get("/api/orders/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const order = await storage.getOrderWithItems(Number(req.params.id));
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.userId !== userId) return res.status(403).json({ message: "Forbidden" });

    res.json(order);
  });

  app.post("/api/checkout", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (!user) return res.sendStatus(401);

    const schema = z.object({
      billingName: z.string().min(1),
      billingEmail: z.string().email(),
      billingPhone: z.string().min(10),
      billingAddress: z.string().optional(),
      billingCity: z.string().optional(),
      billingState: z.string().optional(),
      billingZip: z.string().optional(),
    });

    const data = schema.parse(req.body);
    const userType = user.role || "customer";

    try {
      const order = await storage.createOrderFromCart(userId, userType, {
        name: data.billingName,
        email: data.billingEmail,
        phone: data.billingPhone,
        address: data.billingAddress,
        city: data.billingCity,
        state: data.billingState,
        zip: data.billingZip,
      });

      res.status(201).json(order);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Checkout failed" });
    }
  });

  app.get("/api/payment/initiate/:orderId", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const order = await storage.getOrder(Number(req.params.orderId));
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.userId !== userId) return res.status(403).json({ message: "Forbidden" });

    const useSandboxBypass = process.env.NODE_ENV === "development" && !process.env.CCAVENUE_MERCHANT_ID;

    if (useSandboxBypass) {
      res.json({
        gatewayUrl: `/api/payment/sandbox/${order.id}`,
        accessCode: "SANDBOX",
        encRequest: "sandbox_mode",
        orderId: order.id,
        sandbox: true,
      });
      return;
    }

    const { generateEncryptedRequest, ccavenueConfig, getPaymentGatewayUrl } = await import("./ccavenue");

    const baseUrl = process.env.REPL_SLUG 
      ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`
      : "http://localhost:5000";

    const encRequest = generateEncryptedRequest({
      orderId: order.ccavenueOrderId || `ORD${order.id}`,
      amount: order.total,
      billingName: order.billingName || "Customer",
      billingEmail: order.billingEmail || "customer@example.com",
      billingPhone: order.billingPhone || "9999999999",
      billingAddress: order.billingAddress || undefined,
      billingCity: order.billingCity || undefined,
      billingState: order.billingState || undefined,
      billingZip: order.billingZip || undefined,
      redirectUrl: `${baseUrl}/api/payment/response`,
      cancelUrl: `${baseUrl}/api/payment/response`,
    });

    res.json({
      gatewayUrl: getPaymentGatewayUrl(),
      accessCode: ccavenueConfig.accessCode,
      encRequest,
      orderId: order.id,
    });
  });

  app.get("/api/payment/sandbox/:orderId", async (req, res) => {
    if (process.env.NODE_ENV !== "development") {
      return res.status(403).send("Sandbox only available in development mode");
    }

    const orderId = Number(req.params.orderId);
    const order = await storage.getOrder(orderId);
    
    if (!order) {
      return res.status(404).send("Order not found");
    }

    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Sandbox - Kyro 360</title>
        <style>
          body { font-family: system-ui, sans-serif; max-width: 500px; margin: 50px auto; padding: 20px; }
          .card { background: #f9f9f9; border-radius: 12px; padding: 24px; border: 1px solid #ddd; }
          h2 { color: #333; margin-bottom: 8px; }
          .amount { font-size: 32px; font-weight: bold; color: #22c55e; margin: 16px 0; }
          .info { color: #666; margin: 8px 0; font-size: 14px; }
          .buttons { display: flex; gap: 12px; margin-top: 24px; }
          button { flex: 1; padding: 14px; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: 600; }
          .success { background: #22c55e; color: white; }
          .fail { background: #ef4444; color: white; }
          .badge { display: inline-block; background: #fef3c7; color: #92400e; padding: 4px 12px; border-radius: 20px; font-size: 12px; margin-bottom: 16px; }
        </style>
      </head>
      <body>
        <div class="card">
          <span class="badge">Sandbox Mode</span>
          <h2>Payment Gateway Simulation</h2>
          <p class="info">Order #${order.id}</p>
          <div class="amount">Rs. ${Number(order.total).toLocaleString('en-IN')}</div>
          <p class="info">Billing: ${order.billingName}</p>
          <p class="info">Email: ${order.billingEmail}</p>
          <p class="info">This is a test payment simulation. Choose an outcome:</p>
          <div class="buttons">
            <button class="success" onclick="window.location='/api/payment/sandbox/${orderId}/success'">Simulate Success</button>
            <button class="fail" onclick="window.location='/api/payment/sandbox/${orderId}/fail'">Simulate Failure</button>
          </div>
        </div>
      </body>
      </html>
    `);
  });

  app.get("/api/payment/sandbox/:orderId/success", async (req, res) => {
    if (process.env.NODE_ENV !== "development") {
      return res.status(403).send("Sandbox only available in development mode");
    }

    const orderId = Number(req.params.orderId);
    const order = await storage.getOrder(orderId);
    
    if (!order) {
      return res.redirect("/payment-failed?error=order_not_found");
    }

    await storage.updateOrderPayment(order.id, {
      status: "confirmed",
      paymentStatus: "paid",
      paymentMethod: "sandbox_test",
      ccavenueTrackingId: `SANDBOX_${Date.now()}`,
      ccavenueBankRefNo: `TEST_${Date.now()}`,
    });

    await storage.clearCart(order.userId);

    res.redirect(`/payment-success?orderId=${order.id}`);
  });

  app.get("/api/payment/sandbox/:orderId/fail", async (req, res) => {
    if (process.env.NODE_ENV !== "development") {
      return res.status(403).send("Sandbox only available in development mode");
    }

    const orderId = Number(req.params.orderId);
    const order = await storage.getOrder(orderId);
    
    if (!order) {
      return res.redirect("/payment-failed?error=order_not_found");
    }

    await storage.updateOrderPayment(order.id, {
      status: "cancelled",
      paymentStatus: "failed",
    });

    res.redirect(`/payment-failed?orderId=${order.id}&error=Payment%20declined%20(sandbox)`);
  });

  app.post("/api/payment/response", async (req, res) => {
    const { decrypt, parseDecryptedResponse } = await import("./ccavenue");
    const { ccavenueConfig } = await import("./ccavenue");

    try {
      const encResp = req.body.encResp;
      if (!encResp) {
        return res.redirect("/payment-failed?error=no_response");
      }

      const decrypted = decrypt(encResp, ccavenueConfig.workingKey);
      const response = parseDecryptedResponse(decrypted);

      const ccOrderId = response.order_id;
      const status = response.order_status;

      const order = await storage.getOrderByCcavenueId(ccOrderId);

      if (!order) {
        return res.redirect("/payment-failed?error=order_not_found");
      }

      if (status === "Success") {
        await storage.updateOrderPayment(order.id, {
          status: "confirmed",
          paymentStatus: "paid",
          paymentMethod: response.payment_mode,
          ccavenueTrackingId: response.tracking_id,
          ccavenueBankRefNo: response.bank_ref_no,
        });
        res.redirect(`/payment-success?orderId=${order.id}`);
      } else {
        await storage.updateOrderPayment(order.id, {
          status: "cancelled",
          paymentStatus: "failed",
        });
        res.redirect(`/payment-failed?orderId=${order.id}&error=${encodeURIComponent(response.failure_message || status)}`);
      }
    } catch (err) {
      console.error("[Payment Response] Error:", err);
      res.redirect("/payment-failed?error=processing_error");
    }
  });

  // ========== NVR MANAGEMENT ==========
  
  // Admin: Get all NVRs
  app.get("/api/admin/nvrs", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });
    
    try {
      const nvrs = await storage.getNvrs();
      res.json(nvrs);
    } catch (err) {
      console.error("[NVR] Error fetching NVRs:", err);
      res.status(500).json({ message: "Failed to fetch NVRs" });
    }
  });

  // Admin: Create NVR
  app.post("/api/admin/nvrs", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    try {
      const nvrData = z.object({
        serialNumber: z.string().min(1),
        brand: z.string().min(1),
        model: z.string().optional().nullable(),
        customerId: z.string().min(1),
        providerId: z.number(),
        installedAt: z.string().optional().nullable(),
        notes: z.string().optional().nullable(),
      }).parse(req.body);

      const nvr = await storage.createNvr({
        ...nvrData,
        installedAt: nvrData.installedAt ? new Date(nvrData.installedAt) : null,
      });
      res.json(nvr);
    } catch (err) {
      console.error("[NVR] Error creating NVR:", err);
      res.status(400).json({ message: "Failed to create NVR" });
    }
  });

  // Admin: Update NVR
  app.patch("/api/admin/nvrs/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    try {
      const id = Number(req.params.id);
      const updates = z.object({
        serialNumber: z.string().min(1).optional(),
        brand: z.string().min(1).optional(),
        model: z.string().optional().nullable(),
        customerId: z.string().min(1).optional(),
        providerId: z.number().optional(),
        installedAt: z.string().optional().nullable(),
        notes: z.string().optional().nullable(),
      }).parse(req.body);

      const nvr = await storage.updateNvr(id, {
        ...updates,
        installedAt: updates.installedAt ? new Date(updates.installedAt) : undefined,
      });
      res.json(nvr);
    } catch (err) {
      console.error("[NVR] Error updating NVR:", err);
      res.status(400).json({ message: "Failed to update NVR" });
    }
  });

  // Admin: Delete NVR
  app.delete("/api/admin/nvrs/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    try {
      const id = Number(req.params.id);
      await storage.deleteNvr(id);
      res.json({ success: true });
    } catch (err) {
      console.error("[NVR] Error deleting NVR:", err);
      res.status(400).json({ message: "Failed to delete NVR" });
    }
  });

  // Provider: Get their customers (referred + from leads)
  app.get("/api/provider/customers", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const provider = await storage.getProviderByUserId(userId);
      if (!provider) return res.status(404).json({ message: "Provider not found" });
      
      // Require active subscription to access customer data
      if (!provider.subscriptionActive) {
        return res.status(403).json({ 
          message: "Active subscription required to access customer data",
          subscriptionRequired: true 
        });
      }
      
      // Get customers referred by this provider
      const referredCustomers = await storage.getCustomersByReferredProvider(provider.id);
      
      // Get customers from leads assigned to this provider (uses same subscription-gated logic)
      const leads = await storage.getLeads("provider", userId);
      const leadCustomerIds = Array.from(new Set(
        leads.filter(lead => lead.customerId).map(lead => lead.customerId)
      ));
      
      // Batch fetch lead customers
      const leadCustomers = await storage.getUsersByIds(leadCustomerIds);
      
      // Combine and deduplicate
      const referredIds = new Set(referredCustomers.map(rc => rc.id));
      const uniqueLeadCustomers = leadCustomers.filter(c => !referredIds.has(c.id));
      const allCustomers = [...referredCustomers, ...uniqueLeadCustomers];
      
      res.json(allCustomers.map(c => ({
        id: c.id,
        name: c.fullName || c.username || c.phoneNumber,
        phone: c.phoneNumber,
      })));
    } catch (err) {
      console.error("[Provider] Error fetching customers:", err);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  // Provider: Get their NVRs
  app.get("/api/provider/nvrs", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const provider = await storage.getProviderByUserId(userId);
      if (!provider) return res.status(404).json({ message: "Provider not found" });
      
      const nvrs = await storage.getNvrsByProvider(provider.id);
      res.json(nvrs);
    } catch (err) {
      console.error("[NVR] Error fetching provider NVRs:", err);
      res.status(500).json({ message: "Failed to fetch NVRs" });
    }
  });

  // Provider: Create NVR for their customers
  app.post("/api/provider/nvrs", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const provider = await storage.getProviderByUserId(userId);
      if (!provider) return res.status(404).json({ message: "Provider not found" });

      const nvrData = z.object({
        serialNumber: z.string().min(1),
        brand: z.string().min(1),
        model: z.string().optional().nullable(),
        customerId: z.string().min(1),
        installedAt: z.string().optional().nullable(),
        notes: z.string().optional().nullable(),
      }).parse(req.body);

      const nvr = await storage.createNvr({
        ...nvrData,
        providerId: provider.id,
        installedAt: nvrData.installedAt ? new Date(nvrData.installedAt) : null,
      });
      res.json(nvr);
    } catch (err) {
      console.error("[NVR] Error creating NVR:", err);
      res.status(400).json({ message: "Failed to create NVR" });
    }
  });

  // Provider: Update their NVR
  app.patch("/api/provider/nvrs/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const provider = await storage.getProviderByUserId(userId);
      if (!provider) return res.status(404).json({ message: "Provider not found" });

      const id = Number(req.params.id);
      const existingNvr = await storage.getNvr(id);
      if (!existingNvr || existingNvr.providerId !== provider.id) {
        return res.status(403).json({ message: "Not authorized to update this NVR" });
      }

      const updates = z.object({
        serialNumber: z.string().min(1).optional(),
        brand: z.string().min(1).optional(),
        model: z.string().optional().nullable(),
        customerId: z.string().min(1).optional(),
        installedAt: z.string().optional().nullable(),
        notes: z.string().optional().nullable(),
      }).parse(req.body);

      const nvr = await storage.updateNvr(id, {
        ...updates,
        installedAt: updates.installedAt ? new Date(updates.installedAt) : undefined,
      });
      res.json(nvr);
    } catch (err) {
      console.error("[NVR] Error updating NVR:", err);
      res.status(400).json({ message: "Failed to update NVR" });
    }
  });

  // Provider: Delete their NVR
  app.delete("/api/provider/nvrs/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const provider = await storage.getProviderByUserId(userId);
      if (!provider) return res.status(404).json({ message: "Provider not found" });

      const id = Number(req.params.id);
      const existingNvr = await storage.getNvr(id);
      if (!existingNvr || existingNvr.providerId !== provider.id) {
        return res.status(403).json({ message: "Not authorized to delete this NVR" });
      }

      await storage.deleteNvr(id);
      res.json({ success: true });
    } catch (err) {
      console.error("[NVR] Error deleting NVR:", err);
      res.status(400).json({ message: "Failed to delete NVR" });
    }
  });

  // Customer: Get their NVRs (read-only)
  app.get("/api/customer/nvrs", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const nvrs = await storage.getNvrsByCustomer(userId);
      res.json(nvrs);
    } catch (err) {
      console.error("[NVR] Error fetching customer NVRs:", err);
      res.status(500).json({ message: "Failed to fetch NVRs" });
    }
  });

  // ==================== NVR Issues ====================

  // Admin: Manually trigger email ingestion
  app.post("/api/admin/check-email", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    try {
      console.log("[Email Ingestion] Manual trigger by admin");
      await runEmailIngestion();
      res.json({ success: true, message: "Email inbox checked successfully" });
    } catch (err) {
      console.error("[Email Ingestion] Manual trigger failed:", err);
      res.status(500).json({ message: "Failed to check email inbox" });
    }
  });

  // Admin: Get all issues with optional filters and pagination
  app.get("/api/admin/nvr-issues", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.sendStatus(403);

    try {
      const { status, severity, providerId, customerId, fromDate, toDate, search, page, limit } = req.query;
      const filters: { status?: string; severity?: string; providerId?: number; customerId?: string; fromDate?: string; toDate?: string; search?: string; page?: number; limit?: number } = {};
      if (status && typeof status === "string" && status !== "all") filters.status = status;
      if (severity && typeof severity === "string" && severity !== "all") filters.severity = severity;
      if (providerId) filters.providerId = Number(providerId);
      if (customerId && typeof customerId === "string") filters.customerId = customerId;
      if (fromDate && typeof fromDate === "string") filters.fromDate = fromDate;
      if (toDate && typeof toDate === "string") filters.toDate = toDate;
      if (search && typeof search === "string") filters.search = search;
      if (page) filters.page = Number(page);
      if (limit) filters.limit = Number(limit);

      const result = await storage.getNvrIssuesPaginated(filters);
      res.json(result);
    } catch (err) {
      console.error("[NVR Issues] Error fetching issues:", err);
      res.status(500).json({ message: "Failed to fetch issues" });
    }
  });

  // Admin: Get single issue
  app.get("/api/admin/nvr-issues/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.sendStatus(403);

    try {
      const id = Number(req.params.id);
      const issue = await storage.getNvrIssue(id);
      if (!issue) return res.status(404).json({ message: "Issue not found" });
      res.json(issue);
    } catch (err) {
      console.error("[NVR Issues] Error fetching issue:", err);
      res.status(500).json({ message: "Failed to fetch issue" });
    }
  });

  // Admin: Update issue (resolve, link to NVR, etc.)
  app.patch("/api/admin/nvr-issues/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.sendStatus(403);

    try {
      const id = Number(req.params.id);
      const { status, nvrId, resolutionNotes, severity } = req.body;
      
      const updates: Record<string, unknown> = {};
      if (status) {
        updates.status = status;
        if (status === "resolved") {
          updates.resolvedAt = new Date();
        }
      }
      if (nvrId !== undefined) {
        updates.nvrId = nvrId;
        if (nvrId) {
          const nvr = await storage.getNvr(nvrId);
          if (nvr) {
            updates.providerId = nvr.providerId;
            updates.customerId = nvr.customerId;
            updates.status = "open";
          }
        }
      }
      if (resolutionNotes) updates.resolutionNotes = resolutionNotes;
      if (severity) updates.severity = severity;

      const updated = await storage.updateNvrIssue(id, updates);
      res.json(updated);
    } catch (err) {
      console.error("[NVR Issues] Error updating issue:", err);
      res.status(400).json({ message: "Failed to update issue" });
    }
  });

  // Provider: Get their issues
  app.get("/api/provider/nvr-issues", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const provider = await storage.getProviderByUserId(userId);
      if (!provider) return res.status(404).json({ message: "Provider not found" });

      const issues = await storage.getNvrIssuesByProvider(provider.id);
      res.json(issues);
    } catch (err) {
      console.error("[NVR Issues] Error fetching provider issues:", err);
      res.status(500).json({ message: "Failed to fetch issues" });
    }
  });

  // Provider: Update issue status
  app.patch("/api/provider/nvr-issues/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const provider = await storage.getProviderByUserId(userId);
      if (!provider) return res.status(404).json({ message: "Provider not found" });

      const id = Number(req.params.id);
      const issue = await storage.getNvrIssue(id);
      if (!issue || issue.providerId !== provider.id) {
        return res.status(403).json({ message: "Not authorized to update this issue" });
      }

      const { status, resolutionNotes } = req.body;
      const updates: Record<string, unknown> = {};
      if (status) {
        updates.status = status;
        if (status === "resolved") {
          updates.resolvedAt = new Date();
        }
      }
      if (resolutionNotes) updates.resolutionNotes = resolutionNotes;

      const updated = await storage.updateNvrIssue(id, updates);
      res.json(updated);
    } catch (err) {
      console.error("[NVR Issues] Error updating issue:", err);
      res.status(400).json({ message: "Failed to update issue" });
    }
  });

  // Customer: Get their issues
  app.get("/api/customer/nvr-issues", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const issues = await storage.getNvrIssuesByCustomer(userId);
      res.json(issues);
    } catch (err) {
      console.error("[NVR Issues] Error fetching customer issues:", err);
      res.status(500).json({ message: "Failed to fetch issues" });
    }
  });

  // Admin: Delete issue
  app.delete("/api/admin/nvr-issues/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.sendStatus(403);

    try {
      const id = Number(req.params.id);
      await storage.deleteNvrIssue(id);
      res.json({ success: true });
    } catch (err) {
      console.error("[NVR Issues] Error deleting issue:", err);
      res.status(400).json({ message: "Failed to delete issue" });
    }
  });

  // Provider: Delete their issue
  app.delete("/api/provider/nvr-issues/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const provider = await storage.getProviderByUserId(userId);
      if (!provider) return res.status(404).json({ message: "Provider not found" });

      const id = Number(req.params.id);
      const issue = await storage.getNvrIssue(id);
      if (!issue || issue.providerId !== provider.id) {
        return res.status(403).json({ message: "Not authorized to delete this issue" });
      }

      await storage.deleteNvrIssue(id);
      res.json({ success: true });
    } catch (err) {
      console.error("[NVR Issues] Error deleting issue:", err);
      res.status(400).json({ message: "Failed to delete issue" });
    }
  });

  // Customer: Delete their issue
  app.delete("/api/customer/nvr-issues/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const id = Number(req.params.id);
      const issue = await storage.getNvrIssue(id);
      if (!issue || issue.customerId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this issue" });
      }

      await storage.deleteNvrIssue(id);
      res.json({ success: true });
    } catch (err) {
      console.error("[NVR Issues] Error deleting issue:", err);
      res.status(400).json({ message: "Failed to delete issue" });
    }
  });

  // ==================== Notifications ====================

  // Get user notifications
  app.get("/api/notifications", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const unreadOnly = req.query.unreadOnly === "true";
      const notifications = await storage.getNotifications(userId, unreadOnly);
      res.json(notifications);
    } catch (err) {
      console.error("[Notifications] Error fetching notifications:", err);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  // Get unread notification count
  app.get("/api/notifications/count", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (err) {
      console.error("[Notifications] Error fetching count:", err);
      res.status(500).json({ message: "Failed to fetch notification count" });
    }
  });

  // Mark single notification as read
  app.patch("/api/notifications/:id/read", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const id = Number(req.params.id);
      const updated = await storage.markNotificationAsRead(id);
      res.json(updated);
    } catch (err) {
      console.error("[Notifications] Error marking as read:", err);
      res.status(400).json({ message: "Failed to mark notification as read" });
    }
  });

  // Mark all notifications as read
  app.post("/api/notifications/mark-all-read", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      await storage.markAllNotificationsAsRead(userId);
      res.json({ success: true });
    } catch (err) {
      console.error("[Notifications] Error marking all as read:", err);
      res.status(400).json({ message: "Failed to mark notifications as read" });
    }
  });

  // ========== PUSH NOTIFICATIONS ==========
  app.get("/api/push/vapid-public-key", async (_req, res) => {
    try {
      const { getVapidPublicKey } = await import("./services/pushNotification");
      const publicKey = getVapidPublicKey();
      if (!publicKey) {
        return res.status(503).json({ message: "Push notifications not configured" });
      }
      res.json({ publicKey });
    } catch (err) {
      console.error("[Push] Error getting VAPID key:", err);
      res.status(500).json({ message: "Push notifications not configured" });
    }
  });

  app.post("/api/push/subscribe", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const { endpoint, p256dh, auth } = z.object({
        endpoint: z.string(),
        p256dh: z.string(),
        auth: z.string(),
      }).parse(req.body);

      await storage.createPushSubscription({ userId, endpoint, p256dh, auth });
      console.log(`[Push] User ${userId} subscribed`);
      res.json({ success: true });
    } catch (err) {
      console.error("[Push] Subscribe error:", err);
      res.status(400).json({ message: "Failed to subscribe" });
    }
  });

  app.post("/api/push/unsubscribe", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    try {
      const { endpoint } = z.object({ endpoint: z.string() }).parse(req.body);
      await storage.deletePushSubscription(endpoint);
      console.log(`[Push] Subscription removed`);
      res.json({ success: true });
    } catch (err) {
      console.error("[Push] Unsubscribe error:", err);
      res.status(400).json({ message: "Failed to unsubscribe" });
    }
  });

  app.post("/api/push/test", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    try {
      const { sendPushNotification } = await import("./services/pushNotification");
      const result = await sendPushNotification(userId, {
        title: "Test Notification",
        body: "Push notifications are working!",
        url: "/",
      });
      res.json(result);
    } catch (err) {
      console.error("[Push] Test error:", err);
      res.status(500).json({ message: "Failed to send test notification" });
    }
  });

  // ========== QUOTATIONS ==========
  app.get("/api/quotations", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (!user || user.role !== "provider") {
      return res.status(403).json({ message: "Provider access required" });
    }

    const provider = await storage.getProviderByUserId(userId);
    if (!provider) return res.status(404).json({ message: "Provider profile not found" });

    const quotationsList = await storage.getQuotationsByProvider(provider.id);
    res.json(quotationsList);
  });

  app.get("/api/quotations/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const quotationId = Number(req.params.id);
    const quotation = await storage.getQuotation(quotationId);
    if (!quotation) return res.status(404).json({ message: "Quotation not found" });

    const user = await storage.getUser(userId);
    const provider = await storage.getProviderByUserId(userId);
    
    if (user?.role !== "admin" && (!provider || provider.id !== quotation.providerId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.json(quotation);
  });

  app.post("/api/quotations", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const user = await storage.getUser(userId);
    if (!user || user.role !== "provider") {
      return res.status(403).json({ message: "Provider access required" });
    }

    const provider = await storage.getProviderByUserId(userId);
    if (!provider) return res.status(404).json({ message: "Provider profile not found" });

    if (!provider.subscriptionActive) {
      return res.status(403).json({ 
        message: "Active subscription required to create quotations",
        subscriptionRequired: true 
      });
    }

    try {
      const { items, ...quotationData } = z.object({
        leadId: z.number().optional().nullable(),
        customerType: z.enum(["internal", "external"]),
        customerName: z.string().min(1),
        customerPhone: z.string().optional().nullable(),
        customerEmail: z.string().email().optional().nullable(),
        customerAddress: z.string().optional().nullable(),
        projectDescription: z.string().optional().nullable(),
        taxRate: z.string().optional(),
        discountAmount: z.string().optional(),
        validUntil: z.string().optional().nullable(),
        notes: z.string().optional().nullable(),
        termsAndConditions: z.string().optional().nullable(),
        items: z.array(z.object({
          description: z.string().min(1),
          quantity: z.number().min(1),
          unit: z.string().optional(),
          unitPrice: z.string(),
        })).min(1, "At least one item is required"),
      }).parse(req.body);

      // Calculate totals server-side for consistency
      const taxRateNum = parseFloat(quotationData.taxRate || "18");
      const discountNum = Math.max(0, parseFloat(quotationData.discountAmount || "0")); // Ensure non-negative
      
      const itemsWithAmounts = items.map(item => {
        const qty = item.quantity;
        const price = parseFloat(item.unitPrice);
        if (!isFinite(price) || price < 0) {
          throw new Error("Invalid unit price");
        }
        const amount = (qty * price).toFixed(2);
        return { ...item, amount };
      });
      
      const subtotal = itemsWithAmounts.reduce((sum, item) => sum + parseFloat(item.amount), 0);
      const taxAmount = (subtotal * taxRateNum / 100);
      // Ensure discount doesn't exceed subtotal + tax
      const effectiveDiscount = Math.min(discountNum, subtotal + taxAmount);
      const totalAmount = Math.max(0, subtotal + taxAmount - effectiveDiscount);

      const quotationNumber = await storage.generateQuotationNumber(provider.id);
      
      const quotation = await storage.createQuotation(
        {
          providerId: provider.id,
          quotationNumber,
          leadId: quotationData.leadId,
          customerType: quotationData.customerType,
          customerName: quotationData.customerName,
          customerPhone: quotationData.customerPhone,
          customerEmail: quotationData.customerEmail,
          customerAddress: quotationData.customerAddress,
          projectDescription: quotationData.projectDescription,
          subtotal: subtotal.toFixed(2),
          taxRate: taxRateNum.toFixed(2),
          taxAmount: taxAmount.toFixed(2),
          discountAmount: effectiveDiscount.toFixed(2),
          totalAmount: totalAmount.toFixed(2),
          validUntil: quotationData.validUntil ? new Date(quotationData.validUntil) : null,
          notes: quotationData.notes,
          termsAndConditions: quotationData.termsAndConditions,
          status: "draft",
        },
        itemsWithAmounts.map(item => ({
          quotationId: 0,
          description: item.description,
          quantity: item.quantity,
          unit: item.unit || "nos",
          unitPrice: item.unitPrice,
          amount: item.amount,
        }))
      );

      res.status(201).json(quotation);
    } catch (err) {
      console.error("Error creating quotation:", err);
      res.status(400).json({ message: "Invalid quotation data" });
    }
  });

  app.patch("/api/quotations/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const quotationId = Number(req.params.id);
    const quotation = await storage.getQuotation(quotationId);
    if (!quotation) return res.status(404).json({ message: "Quotation not found" });

    const provider = await storage.getProviderByUserId(userId);
    if (!provider || provider.id !== quotation.providerId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (!provider.subscriptionActive) {
      return res.status(403).json({ 
        message: "Active subscription required to update quotations",
        subscriptionRequired: true 
      });
    }

    try {
      const { items, ...updates } = z.object({
        customerName: z.string().optional(),
        customerPhone: z.string().optional().nullable(),
        customerEmail: z.string().email().optional().nullable(),
        customerAddress: z.string().optional().nullable(),
        projectDescription: z.string().optional().nullable(),
        subtotal: z.string().optional(),
        taxRate: z.string().optional(),
        taxAmount: z.string().optional(),
        discountAmount: z.string().optional(),
        totalAmount: z.string().optional(),
        validUntil: z.string().optional().nullable(),
        notes: z.string().optional().nullable(),
        termsAndConditions: z.string().optional().nullable(),
        status: z.enum(["draft", "sent", "approved", "rejected", "expired"]).optional(),
        items: z.array(z.object({
          description: z.string().min(1),
          quantity: z.number().min(1),
          unit: z.string().optional(),
          unitPrice: z.string(),
          amount: z.string(),
        })).optional(),
      }).parse(req.body);

      const updatedData: any = { ...updates };
      if (updates.validUntil) {
        updatedData.validUntil = new Date(updates.validUntil);
      }
      if (updates.status === "sent" && !quotation.sentAt) {
        updatedData.sentAt = new Date();
      }
      if (updates.status === "approved" && !quotation.approvedAt) {
        updatedData.approvedAt = new Date();
      }
      if (updates.status === "rejected" && !quotation.rejectedAt) {
        updatedData.rejectedAt = new Date();
      }

      const updatedQuotation = await storage.updateQuotation(
        quotationId,
        updatedData,
        items?.map(item => ({
          quotationId: quotationId,
          description: item.description,
          quantity: item.quantity,
          unit: item.unit || "nos",
          unitPrice: item.unitPrice,
          amount: item.amount,
        }))
      );

      res.json(updatedQuotation);
    } catch (err) {
      console.error("Error updating quotation:", err);
      res.status(400).json({ message: "Invalid quotation data" });
    }
  });

  app.delete("/api/quotations/:id", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const quotationId = Number(req.params.id);
    const quotation = await storage.getQuotation(quotationId);
    if (!quotation) return res.status(404).json({ message: "Quotation not found" });

    const provider = await storage.getProviderByUserId(userId);
    if (!provider || provider.id !== quotation.providerId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (!provider.subscriptionActive) {
      return res.status(403).json({ 
        message: "Active subscription required",
        subscriptionRequired: true 
      });
    }

    await storage.deleteQuotation(quotationId);
    res.json({ success: true });
  });

  // Download quotation as PDF
  app.get("/api/quotations/:id/pdf", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const quotationId = Number(req.params.id);
    const quotation = await storage.getQuotation(quotationId);
    if (!quotation) return res.status(404).json({ message: "Quotation not found" });

    const user = await storage.getUser(userId);
    const provider = await storage.getProviderByUserId(userId);
    
    if (user?.role !== "admin" && (!provider || provider.id !== quotation.providerId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      const providerData = await storage.getProvider(quotation.providerId);
      
      const pdfBuffer = await generateQuotationPdf({
        quotationNumber: quotation.quotationNumber,
        customerType: quotation.customerType,
        customerName: quotation.customerName,
        customerPhone: quotation.customerPhone,
        customerEmail: quotation.customerEmail,
        customerAddress: quotation.customerAddress,
        projectDescription: quotation.projectDescription,
        subtotal: quotation.subtotal,
        taxRate: quotation.taxRate,
        taxAmount: quotation.taxAmount,
        discountAmount: quotation.discountAmount,
        totalAmount: quotation.totalAmount,
        validUntil: quotation.validUntil,
        notes: quotation.notes,
        termsAndConditions: quotation.termsAndConditions,
        createdAt: quotation.createdAt,
        items: quotation.items || [],
        provider: {
          shopName: providerData?.shopName || null,
          ownerName: providerData?.ownerName || null,
          shopAddress: providerData?.shopAddress || null,
          shopContact: providerData?.shopContact || null,
          gstNumber: providerData?.gstNumber || null,
        },
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="Quotation-${quotation.quotationNumber}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  // Send quotation via WhatsApp
  app.post("/api/quotations/:id/send-whatsapp", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    if (!userId) return res.sendStatus(401);

    const quotationId = Number(req.params.id);
    const quotation = await storage.getQuotation(quotationId);
    if (!quotation) return res.status(404).json({ message: "Quotation not found" });

    const provider = await storage.getProviderByUserId(userId);
    if (!provider || provider.id !== quotation.providerId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (!provider.subscriptionActive) {
      return res.status(403).json({ 
        message: "Active subscription required to send quotations",
        subscriptionRequired: true 
      });
    }

    if (!quotation.customerPhone) {
      return res.status(400).json({ message: "Customer phone number is required to send WhatsApp message" });
    }

    try {
      const providerData = await storage.getProvider(quotation.providerId);
      const validUntilStr = quotation.validUntil 
        ? new Date(quotation.validUntil).toLocaleDateString("en-IN") 
        : "Not specified";
      
      const message = `*Quotation from ${providerData?.shopName || "Kyro 360 Partner"}*

Dear ${quotation.customerName},

Please find below your quotation details:

*Quotation No:* ${quotation.quotationNumber}
*Total Amount:* ₹${parseFloat(quotation.totalAmount).toLocaleString("en-IN")}
*Valid Until:* ${validUntilStr}

${quotation.projectDescription ? `*Project:* ${quotation.projectDescription}\n` : ""}
Thank you for choosing our services!

For any queries, please contact us.

_Powered by Kyro 360_`;

      const sent = await sendWhatsAppMessage(quotation.customerPhone, message);
      
      if (sent) {
        // Update quotation status to sent if it's still draft
        if (quotation.status === "draft") {
          await storage.updateQuotation(quotationId, {
            status: "sent",
            sentAt: new Date(),
          });
        }
        res.json({ success: true, message: "Quotation sent via WhatsApp" });
      } else {
        res.status(500).json({ message: "Failed to send WhatsApp message" });
      }
    } catch (error) {
      console.error("Error sending WhatsApp:", error);
      res.status(500).json({ message: "Failed to send WhatsApp message" });
    }
  });

  // ========== BILLING & WALLET ==========
  
  // Provider submits a bill for a completed lead
  app.post("/api/bills", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const provider = await storage.getProviderByUserId(user.claims.sub);
    if (!provider) {
      return res.status(403).json({ message: "Only providers can create bills" });
    }

    if (!provider.subscriptionActive) {
      return res.status(403).json({ 
        message: "Active subscription required to create bills",
        subscriptionRequired: true 
      });
    }

    try {
      const schema = z.object({
        leadId: z.number(),
        partnerAmount: z.string(),
        description: z.string().optional(),
        itemsJson: z.string().optional(),
      });
      const { leadId, partnerAmount, description, itemsJson } = schema.parse(req.body);

      // Verify lead belongs to this provider and is completed
      const lead = await storage.getLead(leadId);
      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }
      if (lead.providerId !== provider.id) {
        return res.status(403).json({ message: "Lead is not assigned to you" });
      }
      // Allow billing for work_completed or later statuses
      const billableStatuses = ["work_completed", "payment_pending", "payment_received", "completed"];
      if (!billableStatuses.includes(lead.status)) {
        return res.status(400).json({ message: "Work must be completed before creating a bill" });
      }

      // Check if bill already exists for this lead
      const existingBill = await storage.getBillByLead(leadId);
      if (existingBill) {
        return res.status(400).json({ message: "Bill already exists for this lead" });
      }

      const bill = await storage.createBill({
        leadId,
        providerId: provider.id,
        customerId: lead.customerId,
        partnerAmount,
        description,
        itemsJson,
        status: "pending",
      });

      res.json(bill);
    } catch (err: any) {
      console.error("[BILLS] Create error:", err);
      res.status(400).json({ message: err.message || "Failed to create bill" });
    }
  });

  // Get bills for provider or admin
  app.get("/api/bills", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData) {
      return res.status(401).json({ message: "User not found" });
    }

    try {
      let filters: { providerId?: number; customerId?: string; status?: string } = {};
      
      if (userData.role === "admin") {
        if (req.query.status) filters.status = req.query.status as string;
      } else if (userData.role === "provider") {
        const provider = await storage.getProviderByUserId(userData.id);
        if (!provider) return res.status(403).json({ message: "Provider not found" });
        filters.providerId = provider.id;
      } else if (userData.role === "customer") {
        filters.customerId = userData.id;
      } else {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const billsList = await storage.getBills(filters);
      res.json(billsList);
    } catch (err: any) {
      console.error("[BILLS] List error:", err);
      res.status(500).json({ message: "Failed to fetch bills" });
    }
  });

  // Get single bill
  app.get("/api/bills/:id", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const bill = await storage.getBill(parseInt(req.params.id));
    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData) return res.status(401).json({ message: "User not found" });

    // Check access
    if (userData.role === "customer" && bill.customerId !== userData.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    if (userData.role === "provider") {
      const provider = await storage.getProviderByUserId(userData.id);
      if (!provider || bill.providerId !== provider.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    res.json(bill);
  });

  // Admin approves bill and calculates service charge
  app.patch("/api/bills/:id/approve", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const billId = parseInt(req.params.id);
    const bill = await storage.getBill(billId);
    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    if (bill.status !== "pending") {
      return res.status(400).json({ message: "Bill is not in pending status" });
    }

    try {
      // Get configurable billing settings
      const serviceChargeSetting = await storage.getBillingSetting("service_charge_percent");
      const processingFeeSetting = await storage.getBillingSetting("processing_fee");
      
      const serviceChargePercent = serviceChargeSetting ? parseFloat(serviceChargeSetting.settingValue) : 5;
      const processingFee = processingFeeSetting ? parseFloat(processingFeeSetting.settingValue) : 0;

      const partnerAmount = parseFloat(bill.partnerAmount);
      const serviceChargeAmount = partnerAmount * (serviceChargePercent / 100);
      const totalAmount = partnerAmount + serviceChargeAmount + processingFee;

      const updated = await storage.updateBill(billId, {
        serviceChargePercent: serviceChargePercent.toString(),
        serviceChargeAmount: serviceChargeAmount.toString(),
        processingFee: processingFee.toString(),
        totalAmount: totalAmount.toString(),
        status: "approved",
        approvedBy: userData.id,
        approvedAt: new Date(),
      });

      res.json(updated);
    } catch (err: any) {
      console.error("[BILLS] Approve error:", err);
      res.status(500).json({ message: "Failed to approve bill" });
    }
  });

  // Admin marks bill as sent to customer
  app.patch("/api/bills/:id/send", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const billId = parseInt(req.params.id);
    const bill = await storage.getBill(billId);
    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    if (bill.status !== "approved") {
      return res.status(400).json({ message: "Bill must be approved before sending" });
    }

    try {
      const updated = await storage.updateBill(billId, {
        status: "sent",
        sentToCustomerAt: new Date(),
      });

      res.json(updated);
    } catch (err: any) {
      console.error("[BILLS] Send error:", err);
      res.status(500).json({ message: "Failed to update bill" });
    }
  });

  // Provider marks bill as cash collected (provider collects from customer)
  app.patch("/api/bills/:id/cash-collected", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const provider = await storage.getProviderByUserId(user.claims.sub);
    if (!provider) {
      return res.status(403).json({ message: "Only providers can mark cash collected" });
    }

    const billId = parseInt(req.params.id);
    const bill = await storage.getBill(billId);
    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    if (bill.providerId !== provider.id) {
      return res.status(403).json({ message: "This bill does not belong to you" });
    }

    if (bill.status !== "sent") {
      return res.status(400).json({ message: "Bill must be sent to customer first" });
    }

    try {
      // Calculate service charges that will be debited from provider wallet
      const serviceCharges = parseFloat(bill.serviceChargeAmount || "0") + parseFloat(bill.processingFee || "0");

      // Update bill status to paid with cash method
      const updated = await storage.updateBill(billId, {
        status: "paid",
        paidAt: new Date(),
        paymentMethod: "cash",
        paymentReference: `Cash collected by provider`,
      });

      // Debit service charges from provider wallet
      if (serviceCharges > 0) {
        const wallet = await storage.getOrCreateWallet(provider.id);
        const currentBalance = parseFloat(wallet.balance);
        const newBalance = currentBalance - serviceCharges;
        
        await storage.updateWallet(provider.id, {
          balance: newBalance.toString(),
        });

        await storage.createWalletTransaction({
          walletId: wallet.id,
          billId: bill.id,
          type: "debit",
          amount: serviceCharges.toString(),
          description: `Service charges for Lead #${bill.leadId} (Cash collection)`,
          balanceAfter: newBalance.toString(),
        });
      }

      res.json({ 
        ...updated, 
        serviceChargesDeducted: serviceCharges,
        message: `Cash collected. Service charges of ₹${serviceCharges.toFixed(2)} deducted from your wallet.`
      });
    } catch (err: any) {
      console.error("[BILLS] Cash collected error:", err);
      res.status(500).json({ message: "Failed to process cash collection" });
    }
  });

  // Admin marks bill as paid and credits provider wallet
  // For online/bank payments: Credits provider wallet with partnerAmount
  // For cash payments: Use the /api/bills/:id/cash-collected endpoint instead (provider-initiated)
  app.patch("/api/bills/:id/mark-paid", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const billId = parseInt(req.params.id);
    const bill = await storage.getBill(billId);
    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    if (bill.status !== "sent") {
      return res.status(400).json({ message: "Bill must be sent to customer before marking as paid" });
    }

    try {
      const schema = z.object({
        paymentMethod: z.string().optional(),
        paymentReference: z.string().optional(),
      });
      const { paymentMethod, paymentReference } = schema.parse(req.body);

      // For cash payments, use the dedicated cash-collected endpoint
      if (paymentMethod === "cash") {
        return res.status(400).json({ 
          message: "For cash payments, the provider should use the 'Collect Cash' button instead" 
        });
      }

      // Update bill status to paid
      const updated = await storage.updateBill(billId, {
        status: "paid",
        paidAt: new Date(),
        paymentMethod,
        paymentReference,
      });

      // ONLINE/BANK PAYMENT: Admin collects full amount, credits provider share
      const wallet = await storage.getOrCreateWallet(bill.providerId);
      const partnerAmount = parseFloat(bill.partnerAmount);
      const newBalance = parseFloat(wallet.balance) + partnerAmount;
      const newTotalEarnings = parseFloat(wallet.totalEarnings || "0") + partnerAmount;

      await storage.updateWallet(bill.providerId, {
        balance: newBalance.toString(),
        totalEarnings: newTotalEarnings.toString(),
      });

      // Record credit transaction
      await storage.createWalletTransaction({
        walletId: wallet.id,
        billId: bill.id,
        type: "credit",
        amount: partnerAmount.toString(),
        description: `Payment received for Lead #${bill.leadId}`,
        balanceAfter: newBalance.toString(),
      });

      res.json(updated);
    } catch (err: any) {
      console.error("[BILLS] Mark paid error:", err);
      res.status(500).json({ message: "Failed to mark bill as paid" });
    }
  });

  // Provider gets their wallet
  app.get("/api/wallet", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const provider = await storage.getProviderByUserId(user.claims.sub);
    if (!provider) {
      return res.status(403).json({ message: "Only providers have wallets" });
    }

    // Note: Wallet access is allowed without subscription for support payments
    // Subscription check removed to allow providers to pay for technical support

    try {
      const wallet = await storage.getOrCreateWallet(provider.id);
      const transactions = await storage.getWalletTransactions(wallet.id);
      res.json({ wallet, transactions });
    } catch (err: any) {
      console.error("[WALLET] Get error:", err);
      res.status(500).json({ message: "Failed to fetch wallet" });
    }
  });

  // Provider requests payout
  app.post("/api/wallet/payout", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const provider = await storage.getProviderByUserId(user.claims.sub);
    if (!provider) {
      return res.status(403).json({ message: "Only providers can request payouts" });
    }

    if (!provider.subscriptionActive) {
      return res.status(403).json({ 
        message: "Active subscription required to request payouts",
        subscriptionRequired: true 
      });
    }

    try {
      const schema = z.object({
        amount: z.string(),
        paymentMethod: z.enum(["bank_transfer", "upi"]),
        bankAccountName: z.string().optional(),
        bankAccountNumber: z.string().optional(),
        bankIfsc: z.string().optional(),
        upiId: z.string().optional(),
      });
      const data = schema.parse(req.body);

      const wallet = await storage.getOrCreateWallet(provider.id);
      const requestedAmount = parseFloat(data.amount);
      const currentBalance = parseFloat(wallet.balance);

      if (requestedAmount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      if (requestedAmount > currentBalance) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // Create payout request
      const payout = await storage.createPayoutRequest({
        walletId: wallet.id,
        providerId: provider.id,
        amount: data.amount,
        paymentMethod: data.paymentMethod,
        bankAccountName: data.bankAccountName,
        bankAccountNumber: data.bankAccountNumber,
        bankIfsc: data.bankIfsc,
        upiId: data.upiId,
        status: "pending",
      });

      // Move amount to pending balance
      const newBalance = currentBalance - requestedAmount;
      const newPendingBalance = parseFloat(wallet.pendingBalance || "0") + requestedAmount;

      await storage.updateWallet(provider.id, {
        balance: newBalance.toString(),
        pendingBalance: newPendingBalance.toString(),
      });

      // Record transaction
      await storage.createWalletTransaction({
        walletId: wallet.id,
        payoutRequestId: payout.id,
        type: "withdrawal_pending",
        amount: data.amount,
        description: "Payout requested",
        balanceAfter: newBalance.toString(),
      });

      res.json(payout);
    } catch (err: any) {
      console.error("[WALLET] Payout request error:", err);
      res.status(400).json({ message: err.message || "Failed to request payout" });
    }
  });

  // Admin gets all payout requests
  app.get("/api/admin/payouts", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    try {
      const status = req.query.status as string | undefined;
      const payouts = await storage.getPayoutRequests({ status });
      res.json(payouts);
    } catch (err: any) {
      console.error("[PAYOUTS] List error:", err);
      res.status(500).json({ message: "Failed to fetch payout requests" });
    }
  });

  // Admin processes payout (approve/reject)
  app.patch("/api/admin/payouts/:id", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const payoutId = parseInt(req.params.id);
    const payout = await storage.getPayoutRequest(payoutId);
    if (!payout) {
      return res.status(404).json({ message: "Payout request not found" });
    }

    if (payout.status !== "pending") {
      return res.status(400).json({ message: "Payout is not in pending status" });
    }

    try {
      const schema = z.object({
        action: z.enum(["approve", "reject"]),
        transactionReference: z.string().optional(),
        rejectionReason: z.string().optional(),
      });
      const { action, transactionReference, rejectionReason } = schema.parse(req.body);

      const wallet = await storage.getWallet(payout.providerId);
      if (!wallet) {
        return res.status(500).json({ message: "Wallet not found" });
      }

      const payoutAmount = parseFloat(payout.amount);

      if (action === "approve") {
        // Require transaction reference for approval
        if (!transactionReference || transactionReference.trim() === "") {
          return res.status(400).json({ message: "Transaction reference is required for approval" });
        }

        // Complete the payout
        await storage.updatePayoutRequest(payoutId, {
          status: "completed",
          processedBy: userData.id,
          processedAt: new Date(),
          transactionReference,
        });

        // Update wallet
        const newPendingBalance = parseFloat(wallet.pendingBalance || "0") - payoutAmount;
        const newTotalWithdrawn = parseFloat(wallet.totalWithdrawn || "0") + payoutAmount;

        await storage.updateWallet(payout.providerId, {
          pendingBalance: newPendingBalance.toString(),
          totalWithdrawn: newTotalWithdrawn.toString(),
        });

        // Record transaction
        await storage.createWalletTransaction({
          walletId: wallet.id,
          payoutRequestId: payout.id,
          type: "withdrawal_completed",
          amount: payout.amount,
          description: `Payout completed - Ref: ${transactionReference || "N/A"}`,
          balanceAfter: wallet.balance,
        });

        res.json({ success: true, message: "Payout approved and processed" });
      } else {
        // Reject and refund to balance
        await storage.updatePayoutRequest(payoutId, {
          status: "rejected",
          processedBy: userData.id,
          processedAt: new Date(),
          rejectionReason,
        });

        // Return to balance
        const newBalance = parseFloat(wallet.balance) + payoutAmount;
        const newPendingBalance = parseFloat(wallet.pendingBalance || "0") - payoutAmount;

        await storage.updateWallet(payout.providerId, {
          balance: newBalance.toString(),
          pendingBalance: newPendingBalance.toString(),
        });

        // Record transaction
        await storage.createWalletTransaction({
          walletId: wallet.id,
          payoutRequestId: payout.id,
          type: "withdrawal_rejected",
          amount: payout.amount,
          description: `Payout rejected: ${rejectionReason || "No reason provided"}`,
          balanceAfter: newBalance.toString(),
        });

        res.json({ success: true, message: "Payout rejected" });
      }
    } catch (err: any) {
      console.error("[PAYOUTS] Process error:", err);
      res.status(400).json({ message: err.message || "Failed to process payout" });
    }
  });

  // ========== WALLET RECHARGE ==========

  // In-memory store for pending recharge orders (in production, use database)
  const pendingRechargeOrders = new Map<string, { providerId: number; amount: number; createdAt: Date }>();

  // Clean up old pending orders periodically (older than 30 mins)
  setInterval(() => {
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);
    for (const [orderId, data] of pendingRechargeOrders.entries()) {
      if (data.createdAt < thirtyMinsAgo) {
        pendingRechargeOrders.delete(orderId);
      }
    }
  }, 5 * 60 * 1000);

  // Create Razorpay order for wallet recharge
  app.post("/api/wallet/recharge/create-order", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const provider = await storage.getProviderByUserId(user.claims.sub);
    if (!provider) {
      return res.status(403).json({ message: "Only providers can recharge wallet" });
    }

    try {
      const schema = z.object({
        amount: z.number().min(100, "Minimum recharge amount is ₹100"),
      });
      const { amount } = schema.parse(req.body);

      if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        return res.status(500).json({ message: "Payment gateway not configured" });
      }

      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });

      const order = await razorpay.orders.create({
        amount: amount * 100, // Amount in paise
        currency: "INR",
        receipt: `wallet_${provider.id}_${Date.now()}`,
        notes: {
          providerId: provider.id.toString(),
          type: "wallet_recharge",
        },
      });

      // Store order details server-side for verification
      pendingRechargeOrders.set(order.id, {
        providerId: provider.id,
        amount: amount,
        createdAt: new Date(),
      });

      res.json({
        orderId: order.id,
        amount: amount,
        currency: "INR",
        keyId: process.env.RAZORPAY_KEY_ID,
      });
    } catch (err: any) {
      console.error("[WALLET RECHARGE] Create order error:", err?.error || err?.message || err);
      const errorMsg = err?.error?.description || err?.message || "Failed to create payment order";
      res.status(500).json({ message: errorMsg });
    }
  });

  // Verify wallet recharge payment
  app.post("/api/wallet/recharge/verify", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const provider = await storage.getProviderByUserId(user.claims.sub);
    if (!provider) {
      return res.status(403).json({ message: "Only providers can recharge wallet" });
    }

    try {
      const schema = z.object({
        razorpay_order_id: z.string(),
        razorpay_payment_id: z.string(),
        razorpay_signature: z.string(),
      });
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = schema.parse(req.body);

      // Verify order exists in our server-side store
      const orderDetails = pendingRechargeOrders.get(razorpay_order_id);
      if (!orderDetails) {
        return res.status(400).json({ message: "Order not found or already processed" });
      }

      // Verify provider owns this order
      if (orderDetails.providerId !== provider.id) {
        return res.status(403).json({ message: "Order does not belong to you" });
      }

      // Verify signature
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
        .update(body.toString())
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ message: "Invalid payment signature" });
      }

      // Use server-stored amount, not client-provided
      const amount = orderDetails.amount;

      // Remove order from pending (idempotency - can't process twice)
      pendingRechargeOrders.delete(razorpay_order_id);

      // Credit wallet
      const wallet = await storage.getOrCreateWallet(provider.id);
      const newBalance = parseFloat(wallet.balance) + amount;

      await storage.updateWallet(provider.id, {
        balance: newBalance.toString(),
      });

      // Record transaction
      await storage.createWalletTransaction({
        walletId: wallet.id,
        type: "credit",
        amount: amount.toString(),
        description: `Wallet recharge via Razorpay (${razorpay_payment_id})`,
        balanceAfter: newBalance.toString(),
      });

      res.json({ success: true, newBalance: newBalance.toString() });
    } catch (err: any) {
      console.error("[WALLET RECHARGE] Verify error:", err);
      res.status(400).json({ message: err.message || "Payment verification failed" });
    }
  });

  // Admin adds balance to partner wallet
  app.post("/api/admin/partners/:id/add-balance", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const providerId = parseInt(req.params.id);
    const provider = await storage.getProvider(providerId);
    if (!provider) {
      return res.status(404).json({ message: "Partner not found" });
    }

    try {
      const schema = z.object({
        amount: z.number().min(1, "Amount must be at least ₹1"),
        reason: z.string().min(1, "Reason is required"),
      });
      const { amount, reason } = schema.parse(req.body);

      const wallet = await storage.getOrCreateWallet(provider.id);
      const newBalance = parseFloat(wallet.balance) + amount;

      await storage.updateWallet(provider.id, {
        balance: newBalance.toString(),
      });

      // Record transaction
      await storage.createWalletTransaction({
        walletId: wallet.id,
        type: "credit",
        amount: amount.toString(),
        description: `Admin credit: ${reason}`,
        balanceAfter: newBalance.toString(),
      });

      res.json({ success: true, newBalance: newBalance.toString() });
    } catch (err: any) {
      console.error("[ADMIN WALLET] Add balance error:", err);
      res.status(400).json({ message: err.message || "Failed to add balance" });
    }
  });

  // Admin gets partner wallet details
  app.get("/api/admin/partners/:id/wallet", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const providerId = parseInt(req.params.id);
    const provider = await storage.getProvider(providerId);
    if (!provider) {
      return res.status(404).json({ message: "Partner not found" });
    }

    try {
      const wallet = await storage.getOrCreateWallet(provider.id);
      const transactions = await storage.getWalletTransactions(wallet.id);
      res.json({ wallet, transactions, provider: { id: provider.id, shopName: provider.shopName } });
    } catch (err: any) {
      console.error("[ADMIN WALLET] Get error:", err);
      res.status(500).json({ message: "Failed to fetch wallet" });
    }
  });

  // ========== BILLING SETTINGS ==========
  
  // Get all billing settings (admin only)
  app.get("/api/admin/billing-settings", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    try {
      const settings = await storage.getBillingSettings();
      res.json(settings);
    } catch (err: any) {
      console.error("[BILLING SETTINGS] Get error:", err);
      res.status(500).json({ message: "Failed to fetch billing settings" });
    }
  });

  // Update billing setting (admin only)
  app.patch("/api/admin/billing-settings/:key", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    try {
      const schema = z.object({
        value: z.number().min(0),
      });
      const { value } = schema.parse(req.body);

      const updated = await storage.updateBillingSetting(req.params.key, value, userData.id);
      res.json(updated);
    } catch (err: any) {
      console.error("[BILLING SETTINGS] Update error:", err);
      res.status(400).json({ message: err.message || "Failed to update setting" });
    }
  });

  // ========== SYSTEM SETTINGS (SMS/WhatsApp Config) ==========

  app.get("/api/admin/system-settings", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const category = req.query.category as string | undefined;
      const settings = await storage.getSystemSettings(category);
      
      // Mask encrypted/sensitive values - show only that they are set or empty
      const maskedSettings = settings.map(setting => ({
        ...setting,
        settingValue: setting.isEncrypted 
          ? (setting.settingValue ? "••••••••" : "") 
          : setting.settingValue
      }));
      
      res.json(maskedSettings);
    } catch (err: any) {
      res.status(500).json({ message: err.message || "Failed to fetch settings" });
    }
  });

  app.patch("/api/admin/system-settings/:category/:key", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const { category, key } = req.params;
      const { value } = z.object({ value: z.string() }).parse(req.body);
      
      const updated = await storage.updateSystemSetting(category, key, value, user.claims.sub);
      if (!updated) {
        return res.status(404).json({ message: "Setting not found" });
      }
      res.json(updated);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to update setting" });
    }
  });

  app.post("/api/admin/system-settings", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const setting = z.object({
        category: z.string(),
        settingKey: z.string(),
        settingValue: z.string().optional(),
        settingLabel: z.string().optional(),
        settingDescription: z.string().optional(),
        isEncrypted: z.boolean().optional(),
        isActive: z.boolean().optional()
      }).parse(req.body);
      
      const created = await storage.createSystemSetting({ ...setting, updatedBy: user.claims.sub });
      res.json(created);
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to create setting" });
    }
  });

  // Test WhatsApp connection
  app.post("/api/admin/system-settings/test-whatsapp", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const { phoneNumber } = z.object({ phoneNumber: z.string().min(10) }).parse(req.body);
      const { sendWhatsAppMessage } = await import("./services/whatsapp");
      const success = await sendWhatsAppMessage(phoneNumber, "Test message from Kyro 360. If you received this, WhatsApp integration is working!");
      res.json({ success, message: success ? "Test message sent successfully" : "Failed to send test message" });
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to test WhatsApp" });
    }
  });

  // Test SMS connection
  app.post("/api/admin/system-settings/test-sms", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const { phoneNumber, messageType } = z.object({ 
        phoneNumber: z.string().min(10),
        messageType: z.enum(["otp", "lead"]).optional().default("lead")
      }).parse(req.body);
      
      const { sendSmsMessage, getSmsTemplateIds } = await import("./services/sms");
      const smsTemplates = await getSmsTemplateIds();
      let message: string;
      let templateId: string;
      if (messageType === "otp") {
        message = `Your Kyro 360 verification code is: 123456. Valid for 10 minutes. EYE THIRD`;
        templateId = smsTemplates.OTP;
      } else {
        message = `Kyro 360: New lead TEST assigned to you. Customer needs CCTV service. Check your dashboard for details. EYE THIRD`;
        templateId = smsTemplates.LEAD;
      }
      
      const success = await sendSmsMessage(phoneNumber, message, templateId);
      res.json({ 
        success, 
        message: success ? "Test SMS sent successfully" : "Failed to send test SMS. Check server logs for details."
      });
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to test SMS" });
    }
  });

  // ========== LABOURERS (Insurance Workers) ==========

  // Provider gets their labourers
  app.get("/api/providers/me/labourers", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const provider = await storage.getProviderByUserId(user.claims.sub);
    if (!provider) {
      return res.status(403).json({ message: "Only providers can access labourers" });
    }

    const labourers = await storage.getLabourersByProvider(provider.id);
    res.json(labourers);
  });

  // Upload Aadhaar file for labourer (provider only)
  app.post("/api/providers/me/labourers/upload-aadhaar", aadhaarUpload.single("aadhaar"), async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const provider = await storage.getProviderByUserId(user.claims.sub);
    if (!provider) {
      return res.status(403).json({ message: "Only providers can upload files" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    res.json({
      fileUrl: req.file.filename,
      fileName: req.file.originalname,
    });
  });

  // Serve Aadhaar files securely (provider owner or admin only)
  // Uses database lookup to verify ownership rather than filename patterns
  app.get("/api/uploads/aadhaar/:labourerId", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData) {
      return res.status(403).json({ message: "Access denied" });
    }

    const labourerId = parseInt(req.params.labourerId);
    if (isNaN(labourerId)) {
      return res.status(400).json({ message: "Invalid labourer ID" });
    }

    const labourer = await storage.getLabourer(labourerId);
    if (!labourer || !labourer.aadhaarFileUrl) {
      return res.status(404).json({ message: "File not found" });
    }

    const isAdmin = userData.role === "admin";
    const provider = await storage.getProviderByUserId(user.claims.sub);
    const isOwner = provider && labourer.providerId === provider.id;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: "Access denied" });
    }

    const storedValue = labourer.aadhaarFileUrl;
    const filename = storedValue.includes("/") ? path.basename(storedValue) : storedValue;
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9._-]/g, "");
    const filePath = path.join(uploadsDir, sanitizedFilename);
    
    try {
      await fs.promises.access(filePath);
      res.sendFile(filePath);
    } catch {
      res.status(404).json({ message: "File not found" });
    }
  });

  // Provider adds a labourer
  app.post("/api/providers/me/labourers", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const provider = await storage.getProviderByUserId(user.claims.sub);
    if (!provider) {
      return res.status(403).json({ message: "Only providers can add labourers" });
    }

    try {
      const schema = z.object({
        fullName: z.string().min(1, "Full name is required"),
        aadhaarNumber: z.string().length(12, "Aadhaar must be 12 digits").optional(),
        aadhaarFileUrl: z.string().optional(),
        aadhaarFileName: z.string().optional(),
      });
      const data = schema.parse(req.body);

      const labourer = await storage.createLabourer({
        providerId: provider.id,
        ...data,
      });

      res.status(201).json(labourer);
    } catch (err: any) {
      console.error("[LABOURERS] Create error:", err);
      res.status(400).json({ message: err.message || "Failed to add labourer" });
    }
  });

  // Provider deletes a labourer (only if pending)
  app.delete("/api/providers/me/labourers/:id", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const provider = await storage.getProviderByUserId(user.claims.sub);
    if (!provider) {
      return res.status(403).json({ message: "Only providers can manage labourers" });
    }

    const labourerId = parseInt(req.params.id);
    const labourer = await storage.getLabourer(labourerId);
    
    if (!labourer) {
      return res.status(404).json({ message: "Labourer not found" });
    }

    // Check ownership via provider ID comparison
    if (labourer.providerId !== provider.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (labourer.status !== "pending") {
      return res.status(400).json({ message: "Can only delete pending labourers" });
    }

    await storage.deleteLabourer(labourerId);
    res.json({ message: "Labourer deleted successfully" });
  });

  // Admin gets all labourers with optional status filter
  app.get("/api/admin/labourers", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const status = req.query.status as string | undefined;
    const labourers = await storage.getAllLabourers(status);
    res.json(labourers);
  });

  // Admin verifies/approves/rejects a labourer
  app.patch("/api/admin/labourers/:id/verify", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userData = await storage.getUser(user.claims.sub);
    if (!userData || userData.role !== "admin") {
      return res.status(403).json({ message: "Admin only" });
    }

    const labourerId = parseInt(req.params.id);
    const labourer = await storage.getLabourer(labourerId);
    
    if (!labourer) {
      return res.status(404).json({ message: "Labourer not found" });
    }

    try {
      const schema = z.object({
        status: z.enum(["approved", "rejected"]),
        adminNotes: z.string().optional(),
      });
      const { status, adminNotes } = schema.parse(req.body);

      const updated = await storage.updateLabourer(labourerId, {
        status,
        adminNotes,
        reviewedBy: userData.id,
        reviewedAt: new Date(),
      });

      res.json(updated);
    } catch (err: any) {
      console.error("[LABOURERS] Verify error:", err);
      res.status(400).json({ message: err.message || "Failed to verify labourer" });
    }
  });

  // ========== RAZORPAY PAYMENT ==========

  // Create Razorpay order for bill payment
  app.post("/api/payments/create-order", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const schema = z.object({
        billId: z.number(),
      });
      const { billId } = schema.parse(req.body);

      const bill = await storage.getBill(billId);
      if (!bill) {
        return res.status(404).json({ message: "Bill not found" });
      }

      // Verify the bill belongs to this customer and is in 'sent' status
      if (bill.customerId !== user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      if (bill.status !== "sent") {
        return res.status(400).json({ message: "Bill is not ready for payment" });
      }

      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });

      const amount = Math.round(parseFloat(bill.totalAmount || "0") * 100); // Convert to paise

      const order = await razorpay.orders.create({
        amount,
        currency: "INR",
        receipt: `bill_${bill.id}_${Date.now()}`,
        payment_capture: true,
      }) as { id: string; amount: number; currency: string };

      // Save Razorpay order ID to bill
      await storage.updateBill(billId, {
        razorpayOrderId: order.id,
      });

      res.json({
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        billId: bill.id,
        keyId: process.env.RAZORPAY_KEY_ID,
      });
    } catch (err: any) {
      console.error("[PAYMENT] Create order error:", err);
      res.status(500).json({ message: err.message || "Failed to create payment order" });
    }
  });

  // Verify Razorpay payment and update bill
  app.post("/api/payments/verify", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const schema = z.object({
        billId: z.number(),
        razorpay_order_id: z.string(),
        razorpay_payment_id: z.string(),
        razorpay_signature: z.string(),
      });
      const { billId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = schema.parse(req.body);

      const bill = await storage.getBill(billId);
      if (!bill) {
        return res.status(404).json({ message: "Bill not found" });
      }

      if (bill.customerId !== user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      if (bill.status === "paid") {
        return res.status(400).json({ message: "Bill is already paid" });
      }

      // Verify signature
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
        .update(body)
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ message: "Invalid payment signature" });
      }

      // Update bill as paid
      await storage.updateBill(billId, {
        status: "paid",
        paidAt: new Date(),
        paymentMethod: "razorpay",
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        paymentReference: razorpay_payment_id,
      });

      // Credit provider's wallet
      const wallet = await storage.getOrCreateWallet(bill.providerId);
      const partnerAmount = parseFloat(bill.partnerAmount);
      const newBalance = parseFloat(wallet.balance) + partnerAmount;
      const newTotalEarnings = parseFloat(wallet.totalEarnings || "0") + partnerAmount;

      await storage.updateWallet(bill.providerId, {
        balance: newBalance.toString(),
        totalEarnings: newTotalEarnings.toString(),
      });

      // Record transaction
      await storage.createWalletTransaction({
        walletId: wallet.id,
        billId: bill.id,
        type: "credit",
        amount: bill.partnerAmount,
        description: `Payment received for Bill #${bill.id} (Lead #${bill.leadId})`,
        balanceAfter: newBalance.toString(),
      });

      res.json({ success: true, message: "Payment verified and processed" });
    } catch (err: any) {
      console.error("[PAYMENT] Verify error:", err);
      res.status(400).json({ message: err.message || "Payment verification failed" });
    }
  });

  // ========== ADMIN RBAC ROUTES ==========

  // Get current admin user's permissions
  app.get("/api/admin/me/permissions", async (req, res) => {
    const user = req.user as any;
    if (!user?.claims?.sub) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const dbUser = await storage.getUser(user.claims.sub);
    if (!dbUser || dbUser.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const userRole = await storage.getUserAdminRole(user.claims.sub);
    const permissions = await storage.getUserPermissions(user.claims.sub);
    
    // Check if user is a support team member (restricted access)
    const supportTeamMember = await storage.getSupportTeamMemberByUserId(user.claims.sub);
    const isSupportTeamMember = !!supportTeamMember && supportTeamMember.status === "active";
    
    res.json({
      role: userRole?.role || null,
      permissions,
      isSuperAdmin: userRole?.role.name === "super_admin",
      isSupportTeamMember,
    });
  });

  // Get all admin roles
  app.get("/api/admin/roles", requirePermission(ADMIN_PERMISSIONS.ROLES_VIEW), async (req, res) => {
    try {
      const roles = await storage.getAdminRoles();
      res.json(roles);
    } catch (err: any) {
      console.error("[RBAC] Get roles error:", err);
      res.status(500).json({ message: "Failed to get roles" });
    }
  });

  // Create admin role (super admin only)
  app.post("/api/admin/roles", requirePermission(ADMIN_PERMISSIONS.ROLES_MANAGE), async (req, res) => {
    try {
      const schema = z.object({
        name: z.string().min(1).max(50).regex(/^[a-z_]+$/),
        displayName: z.string().min(1).max(100),
        description: z.string().optional(),
        permissions: z.array(z.string()),
      });
      const data = schema.parse(req.body);

      const existing = await storage.getAdminRoleByName(data.name);
      if (existing) {
        return res.status(400).json({ message: "Role name already exists" });
      }

      const role = await storage.createAdminRole(data);
      res.status(201).json(role);
    } catch (err: any) {
      console.error("[RBAC] Create role error:", err);
      res.status(400).json({ message: err.message || "Failed to create role" });
    }
  });

  // Update admin role (super admin only)
  app.patch("/api/admin/roles/:id", requirePermission(ADMIN_PERMISSIONS.ROLES_MANAGE), async (req, res) => {
    try {
      const roleId = parseInt(req.params.id);
      const role = await storage.getAdminRole(roleId);
      
      if (!role) {
        return res.status(404).json({ message: "Role not found" });
      }

      if (role.isSystem && role.name === "super_admin") {
        return res.status(400).json({ message: "Cannot modify super admin role" });
      }

      const schema = z.object({
        displayName: z.string().min(1).max(100).optional(),
        description: z.string().optional(),
        permissions: z.array(z.string()).optional(),
      });
      const updates = schema.parse(req.body);

      const updated = await storage.updateAdminRole(roleId, updates);
      res.json(updated);
    } catch (err: any) {
      console.error("[RBAC] Update role error:", err);
      res.status(400).json({ message: err.message || "Failed to update role" });
    }
  });

  // Delete admin role (super admin only, non-system roles)
  app.delete("/api/admin/roles/:id", requirePermission(ADMIN_PERMISSIONS.ROLES_MANAGE), async (req, res) => {
    try {
      const roleId = parseInt(req.params.id);
      const role = await storage.getAdminRole(roleId);
      
      if (!role) {
        return res.status(404).json({ message: "Role not found" });
      }

      if (role.isSystem) {
        return res.status(400).json({ message: "Cannot delete system roles" });
      }

      await storage.deleteAdminRole(roleId);
      res.json({ success: true });
    } catch (err: any) {
      console.error("[RBAC] Delete role error:", err);
      res.status(500).json({ message: "Failed to delete role" });
    }
  });

  // Get all admin users with their roles
  app.get("/api/admin/users", requirePermission(ADMIN_PERMISSIONS.ROLES_VIEW), async (req, res) => {
    try {
      const adminUsers = await storage.getAdminUsersWithRoles();
      res.json(adminUsers);
    } catch (err: any) {
      console.error("[RBAC] Get admin users error:", err);
      res.status(500).json({ message: "Failed to get admin users" });
    }
  });

  // Search users to promote to admin
  app.get("/api/admin/users/search", requirePermission(ADMIN_PERMISSIONS.ROLES_MANAGE), async (req, res) => {
    try {
      const query = (req.query.q as string || "").trim();
      if (!query || query.length < 2) {
        return res.json([]);
      }
      const allUsers = await storage.getAllUsers();
      const results = allUsers
        .filter(u => u.role !== "admin")
        .filter(u => 
          u.phoneNumber?.includes(query) || 
          u.fullName?.toLowerCase().includes(query.toLowerCase()) ||
          u.username?.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 10);
      res.json(results);
    } catch (err: any) {
      console.error("[RBAC] Search users error:", err);
      res.status(500).json({ message: "Failed to search users" });
    }
  });

  // Promote user to admin
  app.post("/api/admin/users/promote", requirePermission(ADMIN_PERMISSIONS.ROLES_MANAGE), async (req, res) => {
    try {
      const schema = z.object({
        userId: z.string(),
        adminRoleId: z.number(),
      });
      const { userId, adminRoleId } = schema.parse(req.body);
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      if (user.role === "admin") {
        return res.status(400).json({ message: "User is already an admin" });
      }

      const role = await storage.getAdminRole(adminRoleId);
      if (!role) {
        return res.status(404).json({ message: "Role not found" });
      }

      await storage.updateUser(userId, { role: "admin" });
      
      const currentUser = req.user as any;
      await storage.assignAdminRole(userId, adminRoleId, currentUser.claims.sub);

      res.json({ message: "User promoted to admin successfully" });
    } catch (err: any) {
      console.error("[RBAC] Promote user error:", err);
      res.status(500).json({ message: err.message || "Failed to promote user" });
    }
  });

  // Assign role to admin user (super admin only)
  app.post("/api/admin/users/:userId/role", requirePermission(ADMIN_PERMISSIONS.ROLES_MANAGE), async (req, res) => {
    const currentUser = req.user as any;
    try {
      const { userId } = req.params;
      const schema = z.object({
        adminRoleId: z.number(),
      });
      const { adminRoleId } = schema.parse(req.body);

      const targetUser = await storage.getUser(userId);
      if (!targetUser || targetUser.role !== "admin") {
        return res.status(404).json({ message: "Admin user not found" });
      }

      const role = await storage.getAdminRole(adminRoleId);
      if (!role) {
        return res.status(404).json({ message: "Role not found" });
      }

      // Prevent removing super_admin from yourself
      if (targetUser.id === currentUser.claims.sub) {
        const currentRole = await storage.getUserAdminRole(currentUser.claims.sub);
        if (currentRole?.role.name === "super_admin" && role.name !== "super_admin") {
          return res.status(400).json({ message: "Cannot remove super admin role from yourself" });
        }
      }

      const assignment = await storage.assignAdminRole(userId, adminRoleId, currentUser.claims.sub);
      res.json(assignment);
    } catch (err: any) {
      console.error("[RBAC] Assign role error:", err);
      res.status(400).json({ message: err.message || "Failed to assign role" });
    }
  });

  // Remove role from admin user (super admin only)
  app.delete("/api/admin/users/:userId/role", requirePermission(ADMIN_PERMISSIONS.ROLES_MANAGE), async (req, res) => {
    const currentUser = req.user as any;
    try {
      const { userId } = req.params;
      
      // Prevent removing role from yourself
      if (userId === currentUser.claims.sub) {
        return res.status(400).json({ message: "Cannot remove your own admin role" });
      }

      await storage.removeAdminRole(userId);
      res.json({ success: true });
    } catch (err: any) {
      console.error("[RBAC] Remove role error:", err);
      res.status(500).json({ message: "Failed to remove role" });
    }
  });

  // Get available permissions
  app.get("/api/admin/permissions", requirePermission(ADMIN_PERMISSIONS.ROLES_VIEW), async (_req, res) => {
    res.json(ADMIN_PERMISSIONS);
  });

  // ==================== Reports API ====================

  // Customer Report
  app.get("/api/admin/reports/customers", requirePermission(ADMIN_PERMISSIONS.CUSTOMERS_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, district, city, isRegistered } = req.query;
      const filters: any = {};
      if (fromDate) filters.fromDate = fromDate as string;
      if (toDate) filters.toDate = toDate as string;
      if (district && district !== 'all') filters.district = district as string;
      if (city && city !== 'all') filters.city = city as string;
      if (isRegistered && isRegistered !== 'all') filters.isRegistered = isRegistered as string;
      
      const customers = await storage.getCustomersReport(filters);
      res.json(customers);
    } catch (err) {
      console.error("[Reports] Customer report error:", err);
      res.status(500).json({ message: "Failed to generate customer report" });
    }
  });

  // Partner Report
  app.get("/api/admin/reports/partners", requirePermission(ADMIN_PERMISSIONS.PARTNERS_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, district, city, subscriptionStatus, isVerified } = req.query;
      const filters: any = {};
      if (fromDate) filters.fromDate = fromDate as string;
      if (toDate) filters.toDate = toDate as string;
      if (district && district !== 'all') filters.district = district as string;
      if (city && city !== 'all') filters.city = city as string;
      if (subscriptionStatus && subscriptionStatus !== 'all') filters.subscriptionStatus = subscriptionStatus as string;
      if (isVerified && isVerified !== 'all') filters.isVerified = isVerified as string;
      
      const partners = await storage.getPartnersReport(filters);
      res.json(partners);
    } catch (err) {
      console.error("[Reports] Partner report error:", err);
      res.status(500).json({ message: "Failed to generate partner report" });
    }
  });

  // Product Report
  app.get("/api/admin/reports/products", requirePermission(ADMIN_PERMISSIONS.PRODUCTS_VIEW), async (req, res) => {
    try {
      const { category, brand, inStock, minPrice, maxPrice } = req.query;
      const filters: any = {};
      if (category && category !== 'all') filters.category = category as string;
      if (brand && brand !== 'all') filters.brand = brand as string;
      if (inStock && inStock !== 'all') filters.inStock = inStock === 'true';
      if (minPrice) filters.minPrice = parseFloat(minPrice as string);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice as string);
      
      const products = await storage.getProductsReport(filters);
      res.json(products);
    } catch (err) {
      console.error("[Reports] Product report error:", err);
      res.status(500).json({ message: "Failed to generate product report" });
    }
  });

  // Sales Report (Orders)
  app.get("/api/admin/reports/sales", requirePermission(ADMIN_PERMISSIONS.ORDERS_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, status, paymentStatus, userType } = req.query;
      const filters: any = {};
      if (fromDate) filters.fromDate = fromDate as string;
      if (toDate) filters.toDate = toDate as string;
      if (status && status !== 'all') filters.status = status as string;
      if (paymentStatus && paymentStatus !== 'all') filters.paymentStatus = paymentStatus as string;
      if (userType && userType !== 'all') filters.userType = userType as string;
      
      const sales = await storage.getSalesReport(filters);
      res.json(sales);
    } catch (err) {
      console.error("[Reports] Sales report error:", err);
      res.status(500).json({ message: "Failed to generate sales report" });
    }
  });

  // Leads Report
  app.get("/api/admin/reports/leads", requirePermission(ADMIN_PERMISSIONS.LEADS_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, status, priority, source, providerId } = req.query;
      const filters: any = {};
      if (fromDate) filters.fromDate = fromDate as string;
      if (toDate) filters.toDate = toDate as string;
      if (status && status !== 'all') filters.status = status as string;
      if (priority && priority !== 'all') filters.priority = priority as string;
      if (source && source !== 'all') filters.source = source as string;
      if (providerId && providerId !== 'all') filters.providerId = parseInt(providerId as string);
      
      const leads = await storage.getLeadsReport(filters);
      res.json(leads);
    } catch (err) {
      console.error("[Reports] Leads report error:", err);
      res.status(500).json({ message: "Failed to generate leads report" });
    }
  });

  // NVR Report
  app.get("/api/admin/reports/nvrs", requirePermission(ADMIN_PERMISSIONS.NVRS_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, brand, providerId, customerId } = req.query;
      const filters: any = {};
      if (fromDate) filters.fromDate = fromDate as string;
      if (toDate) filters.toDate = toDate as string;
      if (brand && brand !== 'all') filters.brand = brand as string;
      if (providerId && providerId !== 'all') filters.providerId = parseInt(providerId as string);
      if (customerId && customerId !== 'all') filters.customerId = customerId as string;
      
      const nvrs = await storage.getNvrsReport(filters);
      res.json(nvrs);
    } catch (err) {
      console.error("[Reports] NVR report error:", err);
      res.status(500).json({ message: "Failed to generate NVR report" });
    }
  });

  // NVR Issues Report
  app.get("/api/admin/reports/nvr-issues", requirePermission(ADMIN_PERMISSIONS.NVR_ISSUES_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, status, severity, incidentType } = req.query;
      const filters: any = {};
      if (fromDate) filters.fromDate = fromDate as string;
      if (toDate) filters.toDate = toDate as string;
      if (status && status !== 'all') filters.status = status as string;
      if (severity && severity !== 'all') filters.severity = severity as string;
      if (incidentType && incidentType !== 'all') filters.incidentType = incidentType as string;
      
      const issues = await storage.getNvrIssuesReport(filters);
      res.json(issues);
    } catch (err) {
      console.error("[Reports] NVR Issues report error:", err);
      res.status(500).json({ message: "Failed to generate NVR issues report" });
    }
  });

  // Workers (Labourers) Report
  app.get("/api/admin/reports/workers", requirePermission(ADMIN_PERMISSIONS.WORKERS_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, status, providerId, hasAadhaar } = req.query;
      const filters: any = {};
      if (fromDate) filters.fromDate = fromDate as string;
      if (toDate) filters.toDate = toDate as string;
      if (status && status !== 'all') filters.status = status as string;
      if (providerId && providerId !== 'all') filters.providerId = parseInt(providerId as string);
      if (hasAadhaar && hasAadhaar !== 'all') filters.hasAadhaar = hasAadhaar === 'true';
      
      const workers = await storage.getWorkersReport(filters);
      res.json(workers);
    } catch (err) {
      console.error("[Reports] Workers report error:", err);
      res.status(500).json({ message: "Failed to generate workers report" });
    }
  });

  // Get all providers for report filters
  app.get("/api/admin/reports/providers-list", requirePermission(ADMIN_PERMISSIONS.DASHBOARD_VIEW), async (_req, res) => {
    try {
      const providers = await storage.getAllProviders();
      res.json(providers.map((p: any) => ({ id: p.id, name: p.shopName || p.ownerName || `Provider #${p.id}` })));
    } catch (err) {
      console.error("[Reports] Providers list error:", err);
      res.status(500).json({ message: "Failed to get providers list" });
    }
  });

  // ==================== Accounts / Financial Management ====================

  // Get accounts overview with summary metrics
  app.get("/api/admin/accounts/overview", requirePermission(ADMIN_PERMISSIONS.DASHBOARD_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate } = req.query as { fromDate?: string; toDate?: string };
      
      // Get all bills
      const allBills = await storage.getBills();
      let bills = allBills;
      
      // Apply date filter
      if (fromDate || toDate) {
        bills = bills.filter((b: any) => {
          const billDate = new Date(b.createdAt);
          if (fromDate && billDate < new Date(fromDate)) return false;
          if (toDate && billDate > new Date(toDate + "T23:59:59")) return false;
          return true;
        });
      }

      // Calculate revenue metrics
      const paidBills = bills.filter((b: any) => b.status === "paid");
      const totalRevenue = paidBills.reduce((sum: number, b: any) => sum + parseFloat(b.serviceChargeAmount || "0"), 0);
      const totalBilledAmount = paidBills.reduce((sum: number, b: any) => sum + parseFloat(b.totalAmount || "0"), 0);
      const totalPartnerPayouts = paidBills.reduce((sum: number, b: any) => sum + parseFloat(b.partnerAmount || "0"), 0);

      // Pending bills
      const pendingBills = bills.filter((b: any) => ["pending", "approved", "sent"].includes(b.status));
      const pendingAmount = pendingBills.reduce((sum: number, b: any) => sum + parseFloat(b.totalAmount || "0"), 0);

      // Get payouts
      const allPayouts = await storage.getPayoutRequests();
      let payouts = allPayouts;
      if (fromDate || toDate) {
        payouts = payouts.filter((p: any) => {
          const payoutDate = new Date(p.createdAt);
          if (fromDate && payoutDate < new Date(fromDate)) return false;
          if (toDate && payoutDate > new Date(toDate + "T23:59:59")) return false;
          return true;
        });
      }
      
      const completedPayouts = payouts.filter((p: any) => p.status === "completed");
      const totalPayouts = completedPayouts.reduce((sum: number, p: any) => sum + parseFloat(p.amount || "0"), 0);
      const pendingPayouts = payouts.filter((p: any) => ["pending", "approved", "processing"].includes(p.status));
      const pendingPayoutAmount = pendingPayouts.reduce((sum: number, p: any) => sum + parseFloat(p.amount || "0"), 0);

      // Get subscriptions
      const allSubscriptions = await storage.getAllPartnerSubscriptions();
      let subscriptions = allSubscriptions;
      if (fromDate || toDate) {
        subscriptions = subscriptions.filter((s: any) => {
          const subDate = new Date(s.startDate);
          if (fromDate && subDate < new Date(fromDate)) return false;
          if (toDate && subDate > new Date(toDate + "T23:59:59")) return false;
          return true;
        });
      }
      const subscriptionRevenue = subscriptions.filter((s: any) => s.status === "active" || s.paymentStatus === "paid")
        .reduce((sum: number, s: any) => sum + parseFloat(s.amount || "0"), 0);

      // Get orders revenue
      const allOrders = await storage.getAllOrders();
      let orders = allOrders;
      if (fromDate || toDate) {
        orders = orders.filter((o: any) => {
          const orderDate = new Date(o.createdAt);
          if (fromDate && orderDate < new Date(fromDate)) return false;
          if (toDate && orderDate > new Date(toDate + "T23:59:59")) return false;
          return true;
        });
      }
      const paidOrders = orders.filter((o: any) => o.status === "paid" || o.paymentStatus === "success");
      const ordersRevenue = paidOrders.reduce((sum: number, o: any) => sum + parseFloat(o.total || "0"), 0);

      // Get support revenue from completed support tickets
      const allSupportTickets = await storage.getSupportTickets();
      let supportTickets = allSupportTickets;
      if (fromDate || toDate) {
        supportTickets = supportTickets.filter((t: any) => {
          const ticketDate = new Date(t.completedAt || t.createdAt);
          if (fromDate && ticketDate < new Date(fromDate)) return false;
          if (toDate && ticketDate > new Date(toDate + "T23:59:59")) return false;
          return true;
        });
      }
      const completedSupportTickets = supportTickets.filter((t: any) => t.status === "completed");
      const supportRevenue = completedSupportTickets.reduce((sum: number, t: any) => sum + parseFloat(t.amountCharged || "0"), 0);

      res.json({
        totalRevenue: totalRevenue + subscriptionRevenue + supportRevenue, // Service charges + subscriptions + support
        serviceChargeRevenue: totalRevenue,
        subscriptionRevenue,
        supportRevenue,
        ordersRevenue,
        totalBilledAmount,
        totalPartnerPayouts,
        totalPayoutsCompleted: totalPayouts,
        pendingPayoutAmount,
        pendingBillsAmount: pendingAmount,
        billsCount: { total: bills.length, paid: paidBills.length, pending: pendingBills.length },
        payoutsCount: { total: payouts.length, completed: completedPayouts.length, pending: pendingPayouts.length },
        ordersCount: { total: orders.length, paid: paidOrders.length },
        subscriptionsCount: subscriptions.length,
        supportTicketsCount: { total: supportTickets.length, completed: completedSupportTickets.length },
      });
    } catch (err) {
      console.error("[Accounts] Overview error:", err);
      res.status(500).json({ message: "Failed to get accounts overview" });
    }
  });

  // Get all bills for accounts
  app.get("/api/admin/accounts/bills", requirePermission(ADMIN_PERMISSIONS.BILLING_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, status } = req.query as { fromDate?: string; toDate?: string; status?: string };
      
      let bills = await storage.getBills();
      
      // Apply filters
      if (fromDate || toDate || status) {
        bills = bills.filter((b: any) => {
          const billDate = new Date(b.createdAt);
          if (fromDate && billDate < new Date(fromDate)) return false;
          if (toDate && billDate > new Date(toDate + "T23:59:59")) return false;
          if (status && status !== "all" && b.status !== status) return false;
          return true;
        });
      }

      // Enrich with provider and customer names
      const enrichedBills = await Promise.all(bills.map(async (bill: any) => {
        const provider = await storage.getProvider(bill.providerId);
        const customer = await storage.getUser(bill.customerId);
        return {
          ...bill,
          providerName: provider?.shopName || `Provider #${bill.providerId}`,
          customerName: customer?.fullName || customer?.username || "Unknown",
        };
      }));

      res.json(enrichedBills);
    } catch (err) {
      console.error("[Accounts] Bills error:", err);
      res.status(500).json({ message: "Failed to get bills" });
    }
  });

  // Get all payouts for accounts
  app.get("/api/admin/accounts/payouts", requirePermission(ADMIN_PERMISSIONS.BILLING_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, status } = req.query as { fromDate?: string; toDate?: string; status?: string };
      
      let payouts = await storage.getPayoutRequests();
      
      // Apply filters
      if (fromDate || toDate || status) {
        payouts = payouts.filter((p: any) => {
          const payoutDate = new Date(p.createdAt);
          if (fromDate && payoutDate < new Date(fromDate)) return false;
          if (toDate && payoutDate > new Date(toDate + "T23:59:59")) return false;
          if (status && status !== "all" && p.status !== status) return false;
          return true;
        });
      }

      // Enrich with provider names
      const enrichedPayouts = await Promise.all(payouts.map(async (payout: any) => {
        const provider = await storage.getProvider(payout.providerId);
        return {
          ...payout,
          providerName: provider?.shopName || `Provider #${payout.providerId}`,
        };
      }));

      res.json(enrichedPayouts);
    } catch (err) {
      console.error("[Accounts] Payouts error:", err);
      res.status(500).json({ message: "Failed to get payouts" });
    }
  });

  // Get subscriptions for accounts
  app.get("/api/admin/accounts/subscriptions", requirePermission(ADMIN_PERMISSIONS.BILLING_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, status } = req.query as { fromDate?: string; toDate?: string; status?: string };
      
      let subscriptions = await storage.getAllPartnerSubscriptions();
      
      // Apply filters
      if (fromDate || toDate || status) {
        subscriptions = subscriptions.filter((s: any) => {
          const subDate = new Date(s.startDate);
          if (fromDate && subDate < new Date(fromDate)) return false;
          if (toDate && subDate > new Date(toDate + "T23:59:59")) return false;
          if (status && status !== "all" && s.status !== status) return false;
          return true;
        });
      }

      // Enrich with provider names
      const enrichedSubs = await Promise.all(subscriptions.map(async (sub: any) => {
        const provider = await storage.getProvider(sub.providerId);
        return {
          ...sub,
          providerName: provider?.shopName || `Provider #${sub.providerId}`,
        };
      }));

      res.json(enrichedSubs);
    } catch (err) {
      console.error("[Accounts] Subscriptions error:", err);
      res.status(500).json({ message: "Failed to get subscriptions" });
    }
  });

  // Get wallet transactions for accounts
  app.get("/api/admin/accounts/transactions", requirePermission(ADMIN_PERMISSIONS.BILLING_VIEW), async (req, res) => {
    try {
      const { fromDate, toDate, type } = req.query as { fromDate?: string; toDate?: string; type?: string };
      
      let transactions = await storage.getAllWalletTransactions();
      
      // Apply filters
      if (fromDate || toDate || type) {
        transactions = transactions.filter((t: any) => {
          const txDate = new Date(t.createdAt);
          if (fromDate && txDate < new Date(fromDate)) return false;
          if (toDate && txDate > new Date(toDate + "T23:59:59")) return false;
          if (type && type !== "all" && t.type !== type) return false;
          return true;
        });
      }

      res.json(transactions);
    } catch (err) {
      console.error("[Accounts] Transactions error:", err);
      res.status(500).json({ message: "Failed to get transactions" });
    }
  });

  // ==================== Support Tariffs ====================

  app.get("/api/support/tariffs", async (req, res) => {
    try {
      const activeOnly = req.query.active === "true";
      const tariffs = await storage.getSupportTariffs(activeOnly);
      res.json(tariffs);
    } catch (err) {
      console.error("[Support] Get tariffs error:", err);
      res.status(500).json({ message: "Failed to get tariffs" });
    }
  });

  app.get("/api/admin/support/tariffs", requirePermission(ADMIN_PERMISSIONS.SUPPORT_VIEW), async (req, res) => {
    try {
      const tariffs = await storage.getSupportTariffs();
      res.json(tariffs);
    } catch (err) {
      console.error("[Support] Admin get tariffs error:", err);
      res.status(500).json({ message: "Failed to get tariffs" });
    }
  });

  app.post("/api/admin/support/tariffs", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const tariff = await storage.createSupportTariff(req.body);
      res.status(201).json(tariff);
    } catch (err) {
      console.error("[Support] Create tariff error:", err);
      res.status(500).json({ message: "Failed to create tariff" });
    }
  });

  app.patch("/api/admin/support/tariffs/:id", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const tariff = await storage.updateSupportTariff(id, req.body);
      res.json(tariff);
    } catch (err) {
      console.error("[Support] Update tariff error:", err);
      res.status(500).json({ message: "Failed to update tariff" });
    }
  });

  app.delete("/api/admin/support/tariffs/:id", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteSupportTariff(id);
      res.json({ success: true });
    } catch (err) {
      console.error("[Support] Delete tariff error:", err);
      res.status(500).json({ message: "Failed to delete tariff" });
    }
  });

  // ==================== Support Tickets ====================

  app.get("/api/admin/support/tickets", requirePermission(ADMIN_PERMISSIONS.SUPPORT_VIEW), async (req, res) => {
    try {
      const { status, providerId, assignedTo } = req.query;
      const tickets = await storage.getSupportTickets({
        status: status as string,
        providerId: providerId ? parseInt(providerId as string) : undefined,
        assignedTo: assignedTo as string,
      });
      res.json(tickets);
    } catch (err) {
      console.error("[Support] Get tickets error:", err);
      res.status(500).json({ message: "Failed to get tickets" });
    }
  });

  app.get("/api/admin/support/tickets/:id", requirePermission(ADMIN_PERMISSIONS.SUPPORT_VIEW), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const ticket = await storage.getSupportTicket(id);
      if (!ticket) return res.status(404).json({ message: "Ticket not found" });
      res.json(ticket);
    } catch (err) {
      console.error("[Support] Get ticket error:", err);
      res.status(500).json({ message: "Failed to get ticket" });
    }
  });

  app.patch("/api/admin/support/tickets/:id", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const ticket = await storage.updateSupportTicket(id, req.body);
      res.json(ticket);
    } catch (err) {
      console.error("[Support] Update ticket error:", err);
      res.status(500).json({ message: "Failed to update ticket" });
    }
  });

  // Get appointments for a ticket (admin)
  app.get("/api/admin/support/tickets/:id/appointments", requirePermission(ADMIN_PERMISSIONS.SUPPORT_VIEW), async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const appointments = await storage.getSupportAppointments(ticketId);
      res.json(appointments);
    } catch (err) {
      console.error("[Support] Get appointments error:", err);
      res.status(500).json({ message: "Failed to get appointments" });
    }
  });

  // Schedule a support session
  app.post("/api/admin/support/tickets/:id/schedule", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const sessionUser = req.user as any;
      const ticketId = parseInt(req.params.id);
      const { startTime, endTime, assignedToUserId } = req.body;

      const assignTo = assignedToUserId || sessionUser.claims.sub;

      // Validate team member if specified
      if (assignedToUserId) {
        const teamMember = await storage.getSupportTeamMemberByUserId(assignedToUserId);
        if (!teamMember) {
          return res.status(400).json({ message: "Invalid team member" });
        }
        if (teamMember.status !== "active" || !teamMember.isAvailable) {
          return res.status(400).json({ message: "Team member is not available" });
        }
        if ((teamMember.currentTicketCount ?? 0) >= (teamMember.maxConcurrentTickets ?? 5)) {
          return res.status(400).json({ message: "Team member has reached maximum ticket capacity" });
        }
      }

      // Create appointment
      const appointment = await storage.createSupportAppointment({
        ticketId,
        proposedBy: sessionUser.claims.sub,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        status: "confirmed",
      });

      // Generate a room ID for the video call so both parties can join
      const roomId = `support-${ticketId}-${Date.now()}`;

      // Update ticket status with roomId
      await storage.updateSupportTicket(ticketId, {
        status: "scheduled",
        scheduledAt: new Date(startTime),
        assignedTo: assignTo,
        roomId,
      });

      // Update team member ticket count if assigned to a team member
      // Always try to increment - the function handles non-existent team members gracefully
      await storage.incrementTeamMemberTicketCount(assignTo);

      res.status(201).json(appointment);
    } catch (err) {
      console.error("[Support] Schedule session error:", err);
      res.status(500).json({ message: "Failed to schedule session" });
    }
  });

  // Start a support session (generates room ID)
  app.post("/api/admin/support/tickets/:id/start", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const ticket = await storage.getSupportTicket(ticketId);
      if (!ticket) return res.status(404).json({ message: "Ticket not found" });
      if (ticket.status !== "scheduled") {
        return res.status(400).json({ message: "Ticket must be scheduled before starting" });
      }

      // Generate a room ID for the video call
      const roomId = `support-${ticketId}-${Date.now()}`;

      // Update ticket status
      await storage.updateSupportTicket(ticketId, {
        status: "in_progress",
        startedAt: new Date(),
        roomId,
      });

      res.json({ roomId, ticketId });
    } catch (err) {
      console.error("[Support] Start session error:", err);
      res.status(500).json({ message: "Failed to start session" });
    }
  });

  // Complete a support ticket
  app.post("/api/admin/support/tickets/:id/complete", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const { resolution } = req.body;
      const ticket = await storage.getSupportTicket(ticketId);
      if (!ticket) return res.status(404).json({ message: "Ticket not found" });
      if (ticket.status !== "in_progress") {
        return res.status(400).json({ message: "Ticket must be in progress to complete" });
      }

      // Get tariff price
      const tariff = await storage.getSupportTariff(ticket.tariffId);
      if (!tariff) return res.status(400).json({ message: "Tariff not found" });

      // Deduct from wallet
      const wallet = await storage.getOrCreateWallet(ticket.providerId);
      const newBalance = parseFloat(wallet.balance) - parseFloat(tariff.price as string);
      if (newBalance < 0) {
        return res.status(400).json({ message: "Insufficient wallet balance" });
      }

      // Create wallet transaction
      const transaction = await storage.createWalletTransaction({
        walletId: wallet.id,
        type: "debit",
        amount: tariff.price as string,
        description: `Remote Support: ${tariff.name} (Ticket #${ticket.ticketNumber})`,
        balanceAfter: newBalance.toString(),
      });

      // Update wallet balance
      await storage.updateWallet(ticket.providerId!, {
        balance: newBalance.toString(),
      });

      // Update ticket
      await storage.updateSupportTicket(ticketId, {
        status: "completed",
        completedAt: new Date(),
        resolution,
        amountCharged: tariff.price as string,
        walletTransactionId: transaction.id,
      });

      // Decrement team member ticket count if assigned
      if (ticket.assignedTo) {
        await storage.decrementTeamMemberTicketCount(ticket.assignedTo);
      }

      res.json({ message: "Ticket completed", amountCharged: tariff.price });
    } catch (err) {
      console.error("[Support] Complete ticket error:", err);
      res.status(500).json({ message: "Failed to complete ticket" });
    }
  });

  // Cancel a support ticket
  app.post("/api/admin/support/tickets/:id/cancel", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const { reason } = req.body;
      const ticket = await storage.getSupportTicket(ticketId);
      if (!ticket) return res.status(404).json({ message: "Ticket not found" });
      if (ticket.status === "completed" || ticket.status === "cancelled") {
        return res.status(400).json({ message: "Cannot cancel completed or already cancelled ticket" });
      }

      // Decrement team member ticket count if assigned
      if (ticket.assignedTo) {
        await storage.decrementTeamMemberTicketCount(ticket.assignedTo);
      }

      await storage.updateSupportTicket(ticketId, {
        status: "cancelled",
        cancelledAt: new Date(),
        cancellationReason: reason,
      });

      res.json({ message: "Ticket cancelled" });
    } catch (err) {
      console.error("[Support] Cancel ticket error:", err);
      res.status(500).json({ message: "Failed to cancel ticket" });
    }
  });

  // Reassign support ticket to different team member
  app.patch("/api/admin/support/tickets/:id/reassign", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const ticketId = parseInt(req.params.id);
      const { newAssigneeId, reason } = req.body;
      
      if (!newAssigneeId) {
        return res.status(400).json({ message: "New assignee is required" });
      }
      
      const ticket = await storage.getSupportTicket(ticketId);
      if (!ticket) return res.status(404).json({ message: "Ticket not found" });
      
      // Can only reassign pending or scheduled tickets
      if (ticket.status !== "pending" && ticket.status !== "scheduled") {
        return res.status(400).json({ message: "Can only reassign pending or scheduled tickets" });
      }
      
      // Verify new assignee is a valid team member
      const newTeamMember = await storage.getSupportTeamMemberByUserId(newAssigneeId);
      if (!newTeamMember) {
        return res.status(400).json({ message: "Invalid team member" });
      }
      
      // Check if new assignee has capacity
      if (newTeamMember.currentTicketCount >= newTeamMember.maxConcurrentTickets) {
        return res.status(400).json({ message: "Team member has reached maximum concurrent tickets" });
      }
      
      const previousAssignee = ticket.assignedTo;
      
      // Decrement old assignee's count if exists
      if (previousAssignee) {
        await storage.decrementTeamMemberTicketCount(previousAssignee);
      }
      
      // Increment new assignee's count
      await storage.incrementTeamMemberTicketCount(newAssigneeId);
      
      // Update ticket
      await storage.updateSupportTicket(ticketId, {
        assignedTo: newAssigneeId,
      });
      
      // Log the reassignment
      console.log(`[Support] Ticket ${ticket.ticketNumber} reassigned from ${previousAssignee || 'unassigned'} to ${newAssigneeId}. Reason: ${reason || 'No reason provided'}`);
      
      res.json({ message: "Ticket reassigned successfully" });
    } catch (err) {
      console.error("[Support] Reassign ticket error:", err);
      res.status(500).json({ message: "Failed to reassign ticket" });
    }
  });

  // Support Dashboard Stats
  app.get("/api/admin/support/dashboard-stats", requirePermission(ADMIN_PERMISSIONS.SUPPORT_VIEW), async (req, res) => {
    try {
      const stats = await storage.getSupportDashboardStats();
      res.json(stats);
    } catch (err) {
      console.error("[Support] Dashboard stats error:", err);
      res.status(500).json({ message: "Failed to get dashboard stats" });
    }
  });

  // Support Team Management
  app.get("/api/admin/support/team", requirePermission(ADMIN_PERMISSIONS.SUPPORT_VIEW), async (req, res) => {
    try {
      const members = await storage.getSupportTeamMembers();
      res.json(members);
    } catch (err) {
      console.error("[Support] Get team members error:", err);
      res.status(500).json({ message: "Failed to get team members" });
    }
  });

  app.get("/api/admin/support/team/available-admins", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const admins = await storage.getAdminUsersForSupportTeam();
      res.json(admins);
    } catch (err) {
      console.error("[Support] Get available admins error:", err);
      res.status(500).json({ message: "Failed to get available admins" });
    }
  });

  app.get("/api/admin/support/team/available", requirePermission(ADMIN_PERMISSIONS.SUPPORT_VIEW), async (req, res) => {
    try {
      const members = await storage.getAvailableSupportTeamMembers();
      res.json(members);
    } catch (err) {
      console.error("[Support] Get available team members error:", err);
      res.status(500).json({ message: "Failed to get available team members" });
    }
  });

  app.get("/api/admin/support/team/:id", requirePermission(ADMIN_PERMISSIONS.SUPPORT_VIEW), async (req, res) => {
    try {
      const member = await storage.getSupportTeamMember(parseInt(req.params.id));
      if (!member) return res.status(404).json({ message: "Team member not found" });
      res.json(member);
    } catch (err) {
      console.error("[Support] Get team member error:", err);
      res.status(500).json({ message: "Failed to get team member" });
    }
  });

  app.post("/api/admin/support/team", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const { userId, displayName, specializations, maxConcurrentTickets, notes } = req.body;
      if (!userId || !displayName) {
        return res.status(400).json({ message: "User ID and display name are required" });
      }
      const existing = await storage.getSupportTeamMemberByUserId(userId);
      if (existing) {
        return res.status(400).json({ message: "This user is already a team member" });
      }
      const member = await storage.createSupportTeamMember({
        userId,
        displayName,
        specializations: specializations || [],
        maxConcurrentTickets: maxConcurrentTickets || 5,
        notes,
        status: 'active',
        isAvailable: true,
        averageRating: null,
      });
      res.json(member);
    } catch (err) {
      console.error("[Support] Create team member error:", err);
      res.status(500).json({ message: "Failed to create team member" });
    }
  });

  app.patch("/api/admin/support/team/:id", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { displayName, specializations, status, isAvailable, maxConcurrentTickets, notes } = req.body;
      const member = await storage.updateSupportTeamMember(id, {
        displayName,
        specializations,
        status,
        isAvailable,
        maxConcurrentTickets,
        notes,
      });
      res.json(member);
    } catch (err) {
      console.error("[Support] Update team member error:", err);
      res.status(500).json({ message: "Failed to update team member" });
    }
  });

  app.delete("/api/admin/support/team/:id", requirePermission(ADMIN_PERMISSIONS.SUPPORT_MANAGE), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const member = await storage.getSupportTeamMember(id);
      if (!member) return res.status(404).json({ message: "Team member not found" });
      if ((member.currentTicketCount || 0) > 0) {
        return res.status(400).json({ message: "Cannot remove team member with active tickets" });
      }
      await storage.deleteSupportTeamMember(id);
      res.json({ message: "Team member removed" });
    } catch (err) {
      console.error("[Support] Delete team member error:", err);
      res.status(500).json({ message: "Failed to remove team member" });
    }
  });

  // Provider support tickets
  app.get("/api/support/tickets", async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const sessionUser = req.user as any;
      const provider = await storage.getProviderByUserId(sessionUser.claims.sub);
      if (!provider) return res.status(403).json({ message: "Not a provider" });
      const tickets = await storage.getProviderSupportTickets(provider.id);
      res.json(tickets);
    } catch (err) {
      console.error("[Support] Get provider tickets error:", err);
      res.status(500).json({ message: "Failed to get tickets" });
    }
  });

  app.get("/api/support/tickets/:ticketId", async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const sessionUser = req.user as any;
      const provider = await storage.getProviderByUserId(sessionUser.claims.sub);
      if (!provider) return res.status(403).json({ message: "Not a provider" });
      
      const ticketId = parseInt(req.params.ticketId);
      const ticket = await storage.getSupportTicketEnriched(ticketId);
      if (!ticket) return res.status(404).json({ message: "Ticket not found" });
      if (ticket.providerId !== provider.id) {
        return res.status(403).json({ message: "Not authorized to view this ticket" });
      }
      res.json(ticket);
    } catch (err) {
      console.error("[Support] Get provider ticket error:", err);
      res.status(500).json({ message: "Failed to get ticket" });
    }
  });

  app.post("/api/support/tickets", async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const sessionUser = req.user as any;
      const provider = await storage.getProviderByUserId(sessionUser.claims.sub);
      if (!provider) return res.status(403).json({ message: "Not a provider" });

      // Check wallet balance
      const tariff = await storage.getSupportTariff(req.body.tariffId);
      if (!tariff) return res.status(400).json({ message: "Invalid tariff" });

      const wallet = await storage.getOrCreateWallet(provider.id);
      if (parseFloat(wallet.balance) < parseFloat(tariff.price as string)) {
        return res.status(400).json({ message: "Insufficient wallet balance" });
      }

      const ticket = await storage.createSupportTicket({
        ...req.body,
        providerId: provider.id,
        status: "pending",
      });
      res.status(201).json(ticket);
    } catch (err) {
      console.error("[Support] Create ticket error:", err);
      res.status(500).json({ message: "Failed to create ticket" });
    }
  });

  // ==================== Support Appointments ====================

  app.get("/api/support/tickets/:ticketId/appointments", async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const sessionUser = req.user as any;
      const provider = await storage.getProviderByUserId(sessionUser.claims.sub);
      if (!provider) return res.status(403).json({ message: "Not a provider" });

      const ticketId = parseInt(req.params.ticketId);
      const ticket = await storage.getSupportTicket(ticketId);
      if (!ticket || ticket.providerId !== provider.id) {
        return res.status(403).json({ message: "Not authorized to view this ticket" });
      }

      const appointments = await storage.getSupportAppointments(ticketId);
      res.json(appointments);
    } catch (err) {
      console.error("[Support] Get appointments error:", err);
      res.status(500).json({ message: "Failed to get appointments" });
    }
  });

  app.post("/api/support/tickets/:ticketId/appointments", async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const sessionUser = req.user as any;
      const ticketId = parseInt(req.params.ticketId);
      const appointment = await storage.createSupportAppointment({
        ...req.body,
        ticketId,
        proposedBy: sessionUser.claims.sub,
        status: "proposed",
      });
      res.status(201).json(appointment);
    } catch (err) {
      console.error("[Support] Create appointment error:", err);
      res.status(500).json({ message: "Failed to create appointment" });
    }
  });

  app.patch("/api/support/appointments/:id", async (req, res) => {
    try {
      if (!req.user) return res.status(401).json({ message: "Not authenticated" });
      const id = parseInt(req.params.id);
      const appointment = await storage.updateSupportAppointment(id, req.body);
      res.json(appointment);
    } catch (err) {
      console.error("[Support] Update appointment error:", err);
      res.status(500).json({ message: "Failed to update appointment" });
    }
  });

  app.get("/api/admin/support/appointments/upcoming", requirePermission(ADMIN_PERMISSIONS.SUPPORT_VIEW), async (_req, res) => {
    try {
      const appointments = await storage.getUpcomingAppointments();
      res.json(appointments);
    } catch (err) {
      console.error("[Support] Get upcoming appointments error:", err);
      res.status(500).json({ message: "Failed to get appointments" });
    }
  });

  // ==================== Broadcast Notification Routes ====================

  // Get all broadcast templates
  app.get("/api/admin/broadcast/templates", requirePermission(ADMIN_PERMISSIONS.BROADCAST_VIEW), async (_req, res) => {
    try {
      const templates = await storage.getBroadcastTemplates();
      res.json(templates);
    } catch (err) {
      console.error("[Broadcast] Get templates error:", err);
      res.status(500).json({ message: "Failed to get templates" });
    }
  });

  // Create broadcast template
  app.post("/api/admin/broadcast/templates", requirePermission(ADMIN_PERMISSIONS.BROADCAST_MANAGE), async (req, res) => {
    try {
      const sessionUser = req.user as any;
      const userId = sessionUser?.claims?.sub;
      const template = await storage.createBroadcastTemplate({
        ...req.body,
        createdBy: userId,
      });
      res.status(201).json(template);
    } catch (err) {
      console.error("[Broadcast] Create template error:", err);
      res.status(500).json({ message: "Failed to create template" });
    }
  });

  // Update broadcast template
  app.patch("/api/admin/broadcast/templates/:id", requirePermission(ADMIN_PERMISSIONS.BROADCAST_MANAGE), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const template = await storage.updateBroadcastTemplate(id, req.body);
      res.json(template);
    } catch (err) {
      console.error("[Broadcast] Update template error:", err);
      res.status(500).json({ message: "Failed to update template" });
    }
  });

  // Delete broadcast template
  app.delete("/api/admin/broadcast/templates/:id", requirePermission(ADMIN_PERMISSIONS.BROADCAST_MANAGE), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteBroadcastTemplate(id);
      res.json({ success: true });
    } catch (err) {
      console.error("[Broadcast] Delete template error:", err);
      res.status(500).json({ message: "Failed to delete template" });
    }
  });

  // Get all broadcast campaigns
  app.get("/api/admin/broadcast/campaigns", requirePermission(ADMIN_PERMISSIONS.BROADCAST_VIEW), async (_req, res) => {
    try {
      const campaigns = await storage.getBroadcastCampaigns();
      res.json(campaigns);
    } catch (err) {
      console.error("[Broadcast] Get campaigns error:", err);
      res.status(500).json({ message: "Failed to get campaigns" });
    }
  });

  // Get broadcast campaign by ID with recipients
  app.get("/api/admin/broadcast/campaigns/:id", requirePermission(ADMIN_PERMISSIONS.BROADCAST_VIEW), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const campaign = await storage.getBroadcastCampaign(id);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      const recipients = await storage.getBroadcastRecipientsByCampaign(id);
      res.json({ ...campaign, recipients });
    } catch (err) {
      console.error("[Broadcast] Get campaign error:", err);
      res.status(500).json({ message: "Failed to get campaign" });
    }
  });

  // Create broadcast campaign
  app.post("/api/admin/broadcast/campaigns", requirePermission(ADMIN_PERMISSIONS.BROADCAST_MANAGE), async (req, res) => {
    try {
      const sessionUser = req.user as any;
      const userId = sessionUser?.claims?.sub;
      const campaign = await storage.createBroadcastCampaign({
        ...req.body,
        createdBy: userId,
      });
      res.status(201).json(campaign);
    } catch (err) {
      console.error("[Broadcast] Create campaign error:", err);
      res.status(500).json({ message: "Failed to create campaign" });
    }
  });

  // Update broadcast campaign
  app.patch("/api/admin/broadcast/campaigns/:id", requirePermission(ADMIN_PERMISSIONS.BROADCAST_MANAGE), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const campaign = await storage.updateBroadcastCampaign(id, req.body);
      res.json(campaign);
    } catch (err) {
      console.error("[Broadcast] Update campaign error:", err);
      res.status(500).json({ message: "Failed to update campaign" });
    }
  });

  // Delete broadcast campaign
  app.delete("/api/admin/broadcast/campaigns/:id", requirePermission(ADMIN_PERMISSIONS.BROADCAST_MANAGE), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteBroadcastCampaign(id);
      res.json({ success: true });
    } catch (err) {
      console.error("[Broadcast] Delete campaign error:", err);
      res.status(500).json({ message: "Failed to delete campaign" });
    }
  });

  // Preview broadcast audience (get count and sample recipients)
  app.post("/api/admin/broadcast/preview-audience", requirePermission(ADMIN_PERMISSIONS.BROADCAST_VIEW), async (req, res) => {
    try {
      const { audienceType, audienceFilter } = req.body;
      const { previewBroadcastAudience } = await import("./services/broadcast");
      const preview = await previewBroadcastAudience(audienceType, audienceFilter);
      res.json(preview);
    } catch (err) {
      console.error("[Broadcast] Preview audience error:", err);
      res.status(500).json({ message: "Failed to preview audience" });
    }
  });

  // Execute/send broadcast campaign
  app.post("/api/admin/broadcast/campaigns/:id/send", requirePermission(ADMIN_PERMISSIONS.BROADCAST_MANAGE), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { executeBroadcastCampaign } = await import("./services/broadcast");
      const result = await executeBroadcastCampaign(id);
      res.json(result);
    } catch (err) {
      console.error("[Broadcast] Send campaign error:", err);
      res.status(500).json({ message: "Failed to send campaign" });
    }
  });

  // Get campaign recipients
  app.get("/api/admin/broadcast/campaigns/:id/recipients", requirePermission(ADMIN_PERMISSIONS.BROADCAST_VIEW), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const recipients = await storage.getBroadcastRecipientsByCampaign(id);
      res.json(recipients);
    } catch (err) {
      console.error("[Broadcast] Get recipients error:", err);
      res.status(500).json({ message: "Failed to get recipients" });
    }
  });

  // ========== ADMIN AUDIT LOGS ==========
  app.get("/api/admin/audit-logs", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const sessionUser = req.user as any;
    const userId = sessionUser?.claims?.sub;
    const user = await storage.getUser(userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin access required" });

    const entityType = req.query.entityType as string | undefined;
    const action = req.query.action as string | undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

    const result = await storage.getAuditLogs({ entityType, action, limit, offset });

    const performerIds = [...new Set(result.logs.map(l => l.performedBy))];
    const performers: Record<string, string> = {};
    for (const pid of performerIds) {
      const pUser = await storage.getUser(pid);
      if (pUser) {
        performers[pid] = pUser.firstName || pUser.email || pid;
      }
    }

    const logsWithPerformer = result.logs.map(l => ({
      ...l,
      performerName: performers[l.performedBy] || l.performedBy,
    }));

    res.json({ logs: logsWithPerformer, total: result.total });
  });

  // Start email ingestion scheduler (auto-sync every 15 minutes)
  startEmailIngestionScheduler();

  // Start email cleanup scheduler (delete old emails daily)
  startEmailCleanupScheduler();
}
