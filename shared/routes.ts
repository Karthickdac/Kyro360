import { z } from 'zod';
import { insertUserSchema, insertProviderSchema, insertServiceSchema, insertLeadSchema, insertProductSchema, insertOrderSchema, users, providers, services, leads, products, orders } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  users: {
    me: {
      method: 'GET' as const,
      path: '/api/user',
      responses: { 200: z.any() } 
    },
    sendOtp: {
      method: 'POST' as const,
      path: '/api/auth/otp/send',
      input: z.object({ phoneNumber: z.string() }),
      responses: { 200: z.object({ success: z.boolean(), message: z.string() }) }
    },
    verifyOtp: {
      method: 'POST' as const,
      path: '/api/auth/otp/verify',
      input: z.object({ phoneNumber: z.string(), otp: z.string() }),
      responses: { 200: z.any() }
    }
  },
  providers: {
    list: {
      method: 'GET' as const,
      path: '/api/providers',
      input: z.object({
        search: z.string().optional()
      }).optional(),
      responses: { 200: z.array(z.any()) }
    },
    get: {
      method: 'GET' as const,
      path: '/api/providers/:id',
      responses: { 200: z.any(), 404: errorSchemas.notFound }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/providers/:id',
      input: insertProviderSchema.partial(),
      responses: { 200: z.any() }
    }
  },
  services: {
    list: {
      method: 'GET' as const,
      path: '/api/services',
      input: z.object({
        providerId: z.coerce.number().optional(),
        category: z.string().optional()
      }).optional(),
      responses: { 200: z.array(z.any()) }
    },
    create: {
      method: 'POST' as const,
      path: '/api/services',
      input: insertServiceSchema,
      responses: { 201: z.any() }
    }
  },
  leads: {
    list: {
      method: 'GET' as const,
      path: '/api/leads',
      responses: { 200: z.array(z.any()) }
    },
    create: {
      method: 'POST' as const,
      path: '/api/leads',
      input: insertLeadSchema,
      responses: { 201: z.any() }
    },
    assign: {
      method: 'POST' as const,
      path: '/api/leads/:id/assign',
      input: z.object({ providerId: z.number() }),
      responses: { 200: z.any() }
    },
    updateStatus: {
       method: 'PATCH' as const,
       path: '/api/leads/:id/status',
       input: z.object({ status: z.string() }),
       responses: { 200: z.any() }
    }
  },
  products: {
    list: {
      method: 'GET' as const,
      path: '/api/products',
      responses: { 200: z.array(z.any()) }
    },
    create: {
        method: 'POST' as const,
        path: '/api/products',
        input: insertProductSchema,
        responses: { 201: z.any() }
    }
  },
  orders: {
    create: {
      method: 'POST' as const,
      path: '/api/orders',
      input: z.object({
        items: z.array(z.object({ productId: z.number(), quantity: z.number() }))
      }),
      responses: { 201: z.any() }
    }
  }
};

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertProvider = z.infer<typeof insertProviderSchema>;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
