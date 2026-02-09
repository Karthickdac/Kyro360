# Kyro 360 CCTV Services Platform

## Overview

Kyro 360 is a multi-tenant service marketplace connecting customers with CCTV installation and maintenance service providers. It facilitates service requests, product browsing, order management, and provider subscriptions, with an administrative interface for platform operations and product catalog management. The platform aims to streamline CCTV service delivery, offering a comprehensive solution for both service seekers and providers, and enabling efficient administration of the marketplace.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Core Technologies
- **Frontend**: React 18 with TypeScript, Wouter for routing, TanStack React Query for state, shadcn/ui (Radix UI) for components, Tailwind CSS for styling, React Hook Form with Zod for forms.
- **Backend**: Node.js with Express, TypeScript (ES modules), RESTful API.
- **Database**: PostgreSQL with Drizzle ORM for type-safe queries and schema management.
- **Authentication**: Replit Auth via OpenID Connect, three-tier role system (customer, provider, admin).

### Key Features and Modules
- **Role-Based Access**:
    - **Customers**: Service requests, product browsing, cart/checkout, order tracking.
    - **Providers**: Profile management, lead access (subscription-gated), equipment purchasing, order tracking, messaging (subscription-gated).
    - **Admins**: Dashboard, product catalog, order management, payment verification, dispatch slips, lead reassignment, subscription plan management, NVR issue management, support team management, system settings.
- **Subscription Management**: Admin-defined plans with varying pricing and features, gating provider access to leads and messages based on active subscriptions.
- **Lead Management**: Lifecycle includes new, assigned, in_progress, completed, cancelled statuses. Admins can assign and reassign leads with reason tracking.
- **Order Management**: Comprehensive order and payment status tracking, customer/provider history, admin filtering/search, dispatch slip printing.
- **API Contract**: Type-safe API definition using Zod schemas for request/response validation in `shared/routes.ts`.
- **System Settings**: Database-driven configuration for external services (WhatsApp, SMS, SMTP, IMAP, OTP), with secure storage for sensitive credentials.
- **Wallet Features**: Provider wallet recharge via Razorpay, and admin capability for manual balance adjustments.
- **Support System**: Support team management with CRUD operations, specialized roles, and automated ticket counting. Integration for support call recording with quality assurance playback. Ticket reassignment feature for admins to transfer tickets between team members.
- **Broadcast Notifications**: Comprehensive notification broadcasting system for sending messages to all partners, all customers, specific users, or custom phone numbers via WhatsApp and SMS. Includes reusable message templates, campaign management, audience preview, and delivery status tracking.
- **Audit Logging**: Database-persisted audit trail for administrative actions (partner/lead deletions) with mandatory reason tracking, performer identification, and metadata capture. Admin UI at `/admin/audit-logs` with filtering and pagination.
- **Admin Deletion**: Partners and leads can be deleted by admins with mandatory reason, cascading cleanup of all dependent records, and automatic audit log creation.

### Project Structure
Organized into `client/` (React frontend), `server/` (Express backend), `shared/` (common types, schemas, API contracts), and `migrations/`.

## External Dependencies

- **Database**: PostgreSQL (via `DATABASE_URL`)
- **Authentication**: Replit Auth (OpenID Connect), Passport.js, express-session (PostgreSQL store)
- **Mobile Deployment**: Capacitor (for iOS/Android, App ID `com.replit.cctvservices`)
- **Payment Gateway**: Razorpay (for provider wallet recharge)
- **Messaging/Email Services**: Configurable via Admin System Settings for WhatsApp, SMS, SMTP, IMAP.
- **Object Storage**: For support call recordings.