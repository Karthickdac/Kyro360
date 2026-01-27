import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import { storage } from "./storage";

declare global {
  namespace Express {
    interface Request {
      subdomain?: string;
      isSupportPortal?: boolean;
    }
  }
}

async function ensureAdminPhones() {
  const adminPhones = process.env.ADMIN_PHONES?.split(",").map(p => p.trim()).filter(Boolean) || [];
  
  for (const phone of adminPhones) {
    const existingUser = await storage.getUserByPhone(phone);
    if (existingUser) {
      if (existingUser.role !== "admin" || existingUser.isRegistered !== "true") {
        await storage.updateUser(existingUser.id, { role: "admin", isRegistered: "true" });
        console.log(`[admin-bootstrap] Updated ${phone} to admin with registration`);
      }
    } else {
      await storage.createUser({
        phoneNumber: phone,
        role: "admin",
        fullName: "Admin",
        isRegistered: "true",
      });
      console.log(`[admin-bootstrap] Created admin user for ${phone}`);
    }
  }
}

const app = express();
const httpServer = createServer(app);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(
  express.json({
    limit: '10mb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);

app.use(express.urlencoded({ extended: false, limit: '10mb' }));

// Subdomain detection middleware for support.kyro360.com
app.use((req, _res, next) => {
  const host = req.get('host') || '';
  const hostname = host.split(':')[0]; // Remove port if present
  
  // Check if this is the support subdomain
  if (hostname.startsWith('support.') || hostname === 'support') {
    req.subdomain = 'support';
    req.isSupportPortal = true;
  } else {
    req.subdomain = 'main';
    req.isSupportPortal = false;
  }
  
  next();
});

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  await registerRoutes(httpServer, app);
  
  await ensureAdminPhones();

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);
    },
  );
})();
