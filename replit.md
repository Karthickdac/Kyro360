# Kyro 360 CCTV Services Platform

## Overview

A multi-tenant service marketplace platform for CCTV installation and maintenance services. The application connects customers seeking CCTV services with service providers, while administrators manage the platform's product catalog and operations. Built as a full-stack TypeScript application with mobile deployment capabilities via Capacitor.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom theme configuration
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ES modules)
- **API Design**: RESTful endpoints defined in shared routes contract
- **Build System**: Vite for client, esbuild for server bundling

### Authentication
- **Method**: Replit Auth via OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **User Roles**: Three-tier role system (customer, provider, admin)

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` with auth models in `shared/models/auth.ts`
- **Migrations**: Drizzle Kit with push-based schema sync

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/   # UI components including shadcn/ui
│       ├── hooks/        # Custom React hooks for data fetching
│       ├── pages/        # Route components organized by role
│       └── lib/          # Utilities and query client
├── server/           # Express backend
│   ├── replit_integrations/auth/  # Authentication module
│   └── storage.ts    # Database access layer
├── shared/           # Shared types, schemas, and API contracts
└── migrations/       # Database migrations
```

### Role-Based Access
- **Customers**: Find services, create service requests (leads), browse products, shop with cart/checkout, view and track orders
- **Providers**: Manage profile, view assigned leads (requires active subscription), purchase equipment at partner prices, track orders, access messages (requires active subscription)
- **Admins**: Dashboard overview, product catalog management, order management with status updates, payment verification, dispatch slip printing, lead reassignment with reason tracking, subscription plan management

### Subscription Management
- **Subscription Plans**: Admin-managed plans with name, description, pricing, billing period (monthly/quarterly/yearly), duration in days, optional lead limits, message access flags
- **Partner Subscriptions**: Track provider subscription status (active/expired/cancelled/pending), start/end dates, payment reference, cancellation reason
- **Subscription Gating**: Providers without active subscriptions cannot access leads or messages; UI displays subscription required alerts
- **Admin Controls**: AdminPlans page with tabs for managing subscription plans and viewing/managing partner subscriptions

### Lead Management
- **Lead Statuses**: new, assigned, in_progress, completed, cancelled
- **Lead Assignment**: Admin can assign new leads to providers
- **Lead Reassignment**: Admin can reassign leads to different providers with a mandatory reason
  - Tracks previous provider, reassignment date, and reason
  - Available for leads that are assigned or in_progress (not new, completed, or cancelled)
- **Schema Fields**: previousProviderId, reassignedAt, reassignmentReason

### Order Management
- **Order Statuses**: pending, confirmed, processing, shipped, delivered, cancelled
- **Payment Statuses**: pending, paid, failed
- **Features**: Customer/Provider order history, Admin order filtering, search by ID/name/phone, dispatch slip printing with signature fields

### API Contract Pattern
Routes are defined in `shared/routes.ts` using Zod schemas for both input validation and response types, enabling type-safe API consumption on the frontend.

## External Dependencies

### Database
- **PostgreSQL**: Primary database via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries and schema management

### Authentication
- **Replit Auth**: OpenID Connect provider for user authentication
- **Passport.js**: Authentication middleware with OpenID Connect strategy
- **express-session**: Session management with PostgreSQL store

### Mobile Deployment
- **Capacitor**: Cross-platform mobile app deployment (iOS/Android)
- **App ID**: `com.replit.cctvservices`

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session encryption
- `ISSUER_URL`: OpenID Connect issuer (defaults to Replit)
- `REPL_ID`: Replit environment identifier

### System Settings (Database-Driven)
All SMS, WhatsApp, and Email configuration is now managed via the Admin System Settings page (`/admin/system-settings`). Settings are stored in the `systemSettings` table.

#### Categories:
- **WhatsApp**: API URL, Instance ID, Access Token, Enable/Disable
- **SMS**: API URL, API Key, Sender ID, Template ID, Enable/Disable
- **SMTP**: Host, Port, Username, Password, From Email, From Name, TLS, Enable/Disable
- **IMAP**: Host, Port, Username, Password, TLS, Enable/Disable
- **OTP**: Delivery Channel (whatsapp/sms/both), Expiry Minutes, Admin Fixed OTP

#### Security:
- Sensitive values (access tokens, passwords, API keys) are marked as encrypted
- Encrypted values are masked in API responses (show as `••••••••`)
- Admins can update values but cannot view existing encrypted values

### NVR Issue Email Ingestion
The system monitors an email inbox for NVR failure alerts and automatically creates issues.
- **Email Address**: nvrsupport@kyro360.com
- **Configuration**: IMAP settings are now managed via Admin System Settings page

## VPS Deployment

### Configuration Files
- **ecosystem.config.cjs**: PM2 configuration for cluster mode deployment
- **VPS_DEPLOYMENT.md**: Complete deployment guide with step-by-step instructions

### Build Commands
```bash
npm run build    # Build for production
npm run start    # Start production server
```

### PM2 Cluster Mode
The application is configured to run in PM2 cluster mode for optimal performance:
- Uses all available CPU cores
- Automatic restart on failure
- Memory limit of 500MB per instance
- Zero-downtime reloads

### Database Migration Safety
- NEVER use `drizzle-kit push --force` on production with existing data
- Always backup database before deployment: `pg_dump -h host -U user -d database > backup.sql`
- Schema changes should only ADD columns/tables, never DROP

### Environment Variables for VPS
Required in production:
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secure session encryption key
- `NODE_ENV`: Set to "production"
- `PORT`: Default 5000

### Performance Indexes
Recommended database indexes for optimal performance:
- `users.phone_number`
- `leads.status`, `leads.provider_id`
- `orders.user_id`, `orders.status`
- `providers.shop_district` (for district-based filtering)

### Pagination
- **Items per page**: 20 (ITEMS_PER_PAGE constant)
- **API Format**: `{ data: T[], total: number }` for paginated endpoints
- **Query params**: `page` (1-indexed), `limit`
- **Implemented on**: 
  - Customer providers list (/api/providers) - filters: district, city, requestType, serviceType
  - Admin partners list (/api/admin/partners) - filters: search (name/mobile), district, city, status

## End-to-End Testing

### Testing Framework
- **Framework**: Playwright
- **Configuration**: `playwright.config.ts`
- **Test Directory**: `e2e/`

### Running Tests
```bash
npx playwright test              # Run all tests
npx playwright test --ui         # Run with interactive UI
npx playwright test --headed     # Run with browser visible
npx playwright show-report       # View test report
```

### Test Files
- `e2e/auth.spec.ts` - Authentication flow tests
- `e2e/navigation.spec.ts` - Page navigation tests
- `e2e/mobile-responsive.spec.ts` - Mobile responsiveness tests

### Writing Tests
- Use `data-testid` attributes for element selection
- Tests run against `http://localhost:5000`
- Playwright auto-starts the dev server when running tests

### Wallet Features
- **Provider Wallet Recharge**: Razorpay payment gateway integration for wallet recharge
  - Minimum recharge amount: ₹100
  - Quick amount buttons: ₹500, ₹1000, ₹2000, ₹5000
  - Server-side order validation with in-memory pending order store
  - Secure signature verification and idempotency checks
- **Admin Manual Balance**: Admins can add balance to partner wallets with reason tracking

### Admin Portal
- **Grouped Navigation**: Admin sidebar menus organized into 6 collapsible categories:
  - Overview (Dashboard)
  - Users (Customers, Partners, Support Team)
  - Business (Products, Orders, Leads, Quotations, Subscriptions)
  - NVR Management (NVR Issues)
  - Support (Support Dashboard, Support Queue)
  - Settings (System Settings)

## Pending VPS Deployment Changes

### January 27, 2026
1. **Lead Assignment - Provider Filtering by Location**
   - Admin leads page now filters provider dropdown by customer's district and city
   - Shows only providers in matching area for easier assignment
   - Files changed: `server/storage.ts`, `client/src/pages/admin/AdminLeads.tsx`
   - Deploy command: `npm run build && pm2 reload all`

2. **Support Team Management System**
   - Added `supportTeamMembers` table to track specialized admin users handling support
   - CRUD operations for team members with specializations, availability status, and ticket limits
   - Admin can add/remove team members, edit details, toggle availability, view statistics
   - Team member assignment integrated into ticket scheduling workflow
   - Automatic ticket counting: increments on assignment, decrements on completion/cancellation
   - **Restricted Access**: Support team members can only access Support Dashboard and Support Queue pages
   - Navigation filtered for support team members; route guards prevent direct URL access to other admin pages
   - Files changed: `shared/schema.ts`, `server/storage.ts`, `server/routes.ts`, `client/src/pages/admin/AdminSupportTeam.tsx`, `client/src/pages/admin/AdminSupportQueue.tsx`, `client/src/components/AppShell.tsx`, `client/src/App.tsx`
   - Deploy command: `npm run db:push && npm run build && pm2 reload all`

3. **Wallet Recharge with Razorpay**
   - Razorpay payment gateway integration for provider wallet recharge
   - Server-side order validation with secure signature verification
   - Admin can manually add balance to partner wallets with reason tracking
   - Files changed: `server/routes.ts`, `client/src/pages/provider/ProviderWallet.tsx`
   - Environment variables required: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
   - Deploy command: `npm run build && pm2 reload all`

4. **Admin Sidebar Grouping**
   - Admin sidebar menus grouped into 6 logical categories for better organization
   - Uses Collapsible component for expandable menu groups
   - Files changed: `client/src/components/AppShell.tsx`
   - Deploy command: `npm run build && pm2 reload all`

### January 28, 2026
1. **Support Permissions for Super Admin**
   - Added `support:view` and `support:manage` permissions to super_admin role
   - Required SQL: `UPDATE admin_roles SET permissions = array_cat(permissions, ARRAY['support:view', 'support:manage']) WHERE name = 'super_admin';`
   - Deploy command: Run SQL on production database

2. **Add Admin User Feature**
   - Admins can now search for existing users and promote them to admin with a role
   - New API endpoints: `GET /api/admin/users/search`, `POST /api/admin/users/promote`
   - UI: "Add Admin User" button in Admin Users tab with search and role selection
   - Files changed: `server/routes.ts`, `server/storage.ts`, `client/src/pages/admin/AdminRoles.tsx`
   - Deploy command: `npm run build && pm2 reload all`

3. **Access Control Menu Restructure**
   - Separated "Access Control" as parent group with children: Roles, Admin Users
   - Clicking "Admin Users" navigates directly to users tab via URL parameter
   - Files changed: `client/src/components/AppShell.tsx`, `client/src/pages/admin/AdminRoles.tsx`
   - Deploy command: `npm run build && pm2 reload all`

## Key Files Reference
- **server/routes.ts** - All API endpoints
- **server/storage.ts** - Database access layer with all CRUD operations
- **shared/schema.ts** - Database schema and types
- **client/src/components/AppShell.tsx** - Navigation sidebar structure
- **client/src/pages/admin/AdminRoles.tsx** - Role and admin user management
- **client/src/pages/support/NewSupportRequest.tsx** - Partner support request page
- **client/src/pages/provider/ProviderWallet.tsx** - Partner wallet with Razorpay