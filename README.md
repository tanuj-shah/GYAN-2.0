# GYAN: Global Youth Alliance for Nepal

> **"Connecting, Inspiring, & Channeling the global community of Nepali youth directly into the mainstream development of Nepal."**

![GYAN Platform Backdrop](public/img/mountain.webp)

GYAN (Global Youth Alliance for Nepal) is a premium digital platform built to unite the global Nepali diaspora. It connects professionals, visionaries, and leaders to foster national growth through collaboration, structured initiatives, and community-driven programs.

This is **GYAN 2.0** — a full rewrite of the original PHP/MySQL platform, rebuilt from the ground up with **Next.js 16**, **React 19**, **Supabase (PostgreSQL)**, and **Tailwind CSS 4**.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Project Structure](#project-structure)
- [Setup and Installation](#setup-and-installation)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [Deployment](#deployment)
- [Development Workflow](#development-workflow)
- [Security Considerations](#security-considerations)
- [Future Improvements](#future-improvements)

---

## Features

### Member Hub & Directory
- Searchable member directory filtered by name, country, and profession.
- Dynamic profiles with bio, skills, social links, and avatar upload.
- Role-based access control (RBAC) with `user` and `admin` roles.
- Profile strength indicator on the dashboard.

### Vision 2035 Engine
- Structured proposal submission system for nation-building ideas.
- Proposals categorized by sector (Policy, Technical, Visionary, Local Issues).
- Delegation targeting (Ministries, Municipalities, Local Level).
- File attachments stored in a private Supabase bucket with signed URLs.
- Admin review workflow with status updates and user notifications.
- PDF export of proposals for offline distribution.

### Events & Gallery
- Event management with upcoming/past status and countdown timers.
- Automatic status transitions via a scheduled cron job.
- Optional event registration with external URL support.
- Masonry-style gallery albums linked to events with lightbox viewing.

### Insights Engine (Blog)
- Rich text editor (TipTap) with character count for blog creation.
- Multi-stage editorial workflow: Pending → Approved / Rejected.
- Author attribution with profile linking and read-time estimates.
- DOMPurify sanitization on both write and read paths.

### Contact & Newsletter
- Public contact form with email notifications to admins.
- Newsletter subscription endpoint with duplicate handling.

### Authentication & Authorization
- Full auth flow: registration, email OTP verification, login, password reset.
- Middleware-level route protection for authenticated and admin routes.
- Suspended account detection and blocking across the platform.
- Zustand-based global auth state with Supabase `onAuthStateChange` listener.

### Admin Panel
- Dashboard with real-time stats (members, events, pending blogs, messages).
- User management: approve, suspend, and delete accounts.
- Blog review: approve or reject submissions.
- Event CRUD with image upload and gallery management.
- Contact message management with read/delete operations.
- Vision 2035 proposal review with admin notes, notifications, and PDF download.

### Donation
- PayPal-integrated donation page with impact tiers ($25–$500).

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router, Server Components, Route Handlers) |
| **Language** | TypeScript 5 (strict mode) |
| **UI** | React 19, Tailwind CSS 4, Swiper, TipTap rich text editor |
| **State Management** | Zustand |
| **Forms & Validation** | React Hook Form + Zod |
| **Database** | PostgreSQL (via Supabase) |
| **Auth** | Supabase Auth (email/password, OTP, PKCE) |
| **Storage** | Supabase Storage (5 buckets: profiles, events, gallery, blogs, vision2035) |
| **Email** | Nodemailer (SMTP) |
| **PDF Generation** | jsPDF |
| **Date Utilities** | date-fns, nepali-date-converter |
| **Sanitization** | isomorphic-dompurify |
| **Linting** | ESLint 9 + eslint-config-next (Core Web Vitals + TypeScript) |
| **Deployment** | Vercel |

---

## Project Architecture

GYAN 2.0 follows the **Next.js App Router** architecture with a clean separation between server and client concerns:

```
Browser ──► Next.js Middleware (auth guards) ──► App Router
                                                    │
                    ┌───────────────────────────────┼───────────────────────────────┐
                    │                               │                               │
              Server Components              Route Handlers               Client Components
              (pages, layouts)              (src/app/api/**)            ('use client' files)
                    │                               │                               │
                    └───────────────────────────────┼───────────────────────────────┘
                                                    │
                                              Supabase SDK
                                     ┌──────────────┼──────────────┐
                                     │              │              │
                                   Auth        PostgreSQL       Storage
                                  (PKCE)     (with RLS)       (5 buckets)
```

**Key architectural decisions:**

- **Server Components by default** — pages fetch data on the server with the Supabase server client, minimizing client-side JavaScript.
- **Route Handlers as API layer** — all mutations go through `src/app/api/` endpoints with server-side validation and authorization.
- **Middleware for route protection** — `middleware.ts` guards protected and admin routes before any page/API code executes.
- **Row-Level Security (RLS)** — every database table enforces access control at the PostgreSQL level as a defense-in-depth layer.
- **Database triggers** — prevent privilege escalation (e.g., non-admins cannot change their own `role` or `status` via direct API calls).
- **Zustand for client state** — lightweight global store for auth state and flash messages, replacing PHP sessions.

---

## Project Structure

```
gyan-2.0/
├── middleware.ts          # Route protection (auth + admin guards)
├── next.config.ts         # Security headers, CSP, image domains
├── public/img/            # Static images
│
├── src/
│   ├── app/               # Next.js App Router (pages + API routes)
│   │   ├── auth/          # Auth pages (login, register, verify, reset)
│   │   ├── admin/         # Admin panel (server-verified)
│   │   ├── api/           # API route handlers
│   │   └── ...            # Public pages (blog, events, gallery, etc.)
│   │
│   ├── components/        # React components organized by feature
│   ├── hooks/             # Custom hooks (auth state)
│   ├── lib/               # Utilities, email service, Supabase clients
│   ├── store/             # Zustand state management
│   └── types/             # TypeScript interfaces for all DB tables
│
└── supabase/              # SQL migrations (schema, RLS, storage policies)
```

---

## Setup and Installation

### Prerequisites

- **Node.js** 18.17+ (LTS recommended)
- **npm** (comes with Node.js)
- A **Supabase** project (free tier works)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd gyan-2.0
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root. See [Environment Configuration](#environment-configuration) for the full list of required variables.

### 4. Set Up the Database

Run the SQL migration files in order in the **Supabase SQL Editor**:

1. `supabase/01_schema.sql` — Core tables, indexes, and triggers
2. `supabase/02_rls_policies.sql` — Row-Level Security policies
3. `supabase/03_storage_policies.sql` — Storage buckets and access policies
4. `supabase/04_events_migration.sql` — Extended events columns
5. `supabase/05_admin_notes_migration.sql` — Admin notes on proposals
6. `supabase/06_newsletter_migration.sql` — Newsletter subscribers table

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint checks |

---

## Environment Configuration

Create a `.env.local` file with the following variables:

```env
# ── Supabase ─────────────────────────────────────────────
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# ── Application ──────────────────────────────────────────
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ── Internal API Security ────────────────────────────────
INTERNAL_API_SECRET=generate-a-strong-random-string

# ── SMTP (Email) ─────────────────────────────────────────
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM_NAME=GYAN
SMTP_FROM_EMAIL=noreply@yourdomain.com

# ── Cron Job ─────────────────────────────────────────────
CRON_SECRET=generate-a-strong-random-string
```

**Notes:**
- `NEXT_PUBLIC_*` variables are exposed to the browser. All others are server-only.
- `SUPABASE_SERVICE_ROLE_KEY` is required for admin operations like deleting auth users. **Never expose this to the client.**
- `INTERNAL_API_SECRET` protects internal API routes (email relay) from external abuse.
- `CRON_SECRET` authenticates scheduled cron requests.

---

## Database Setup

The database runs on **Supabase PostgreSQL** with the following key tables:

| Table | Purpose |
|---|---|
| `profiles` | User profiles extending Supabase Auth |
| `events` | Community events with scheduling metadata |
| `gallery_images` | Photo albums linked to events |
| `blogs` | User-submitted blog posts with editorial workflow |
| `news` | Admin-published news articles |
| `contact_messages` | Contact form submissions |
| `vision_proposals` | Vision 2035 development proposals |
| `vision_notifications` | In-app notifications for proposal updates |
| `newsletter_subscribers` | Newsletter email subscriptions |

### Storage Buckets

| Bucket | Visibility | Purpose |
|---|---|---|
| `profiles` | Public | User avatar images |
| `events` | Public | Event cover images |
| `gallery` | Public | Gallery photos |
| `blogs` | Public | Blog featured images |
| `vision2035` | **Private** | Proposal attachments (served via signed URLs) |

---

## Deployment

The platform is designed for deployment on **Vercel**.

### Vercel Deployment Steps

1. Connect the repository to a Vercel project.
2. Add all environment variables from [Environment Configuration](#environment-configuration) in the Vercel project settings. Set `NEXT_PUBLIC_APP_URL` to the production domain.
3. Deploy. Vercel automatically detects Next.js and handles builds.

### Cron Job Setup

Add a `vercel.json` to configure the daily event status updater:

```json
{
  "crons": [
    {
      "path": "/api/cron/update-events",
      "schedule": "0 0 * * *"
    }
  ]
}
```

This endpoint transitions `upcoming` events past their date to `past` status. It is protected by the `CRON_SECRET` Bearer token.

---

## Development Workflow

### Branching

- Work on feature branches and submit pull requests for review.
- Run `npm run build` locally before pushing to catch type errors and build issues.

### Code Conventions

- **TypeScript strict mode** is enforced.
- **ESLint** with Core Web Vitals and TypeScript rules via `eslint-config-next`.
- Server Components are the default; add `'use client'` only when interactivity is needed.
- All database types are defined in `src/types/index.ts` as the single source of truth.
- Path alias `@/*` maps to `./src/*` for clean imports.

### Adding a New Feature

1. **Database**: If a new table is needed, create a migration file in `supabase/` and add RLS policies.
2. **Types**: Add the TypeScript interface to `src/types/index.ts`.
3. **API**: Create route handlers in `src/app/api/` with proper auth checks.
4. **UI**: Build page in `src/app/` and extract reusable components to `src/components/`.
5. **Validation**: Use Zod schemas for server-side input validation.

---

## Security Considerations

### Server-Side Protections

- **Content Security Policy (CSP)**: Strict CSP headers configured in `next.config.ts` restricting script sources, frame embedding, and object embedding.
- **Security Headers**: `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Strict-Transport-Security` (HSTS), and `Referrer-Policy` on all responses.
- **Row-Level Security (RLS)**: Every database table enforces access control at the PostgreSQL level. Users can only access data they are authorized to see.
- **Database Triggers**: Prevent privilege escalation — non-admin users cannot modify `role` or `status` columns on profiles or blog status through direct API calls.
- **SSRF Protection**: Image and attachment URLs are validated against the Supabase storage domain before processing with `isSupabaseStorageUrl()`.
- **Input Sanitization**: All user-generated HTML is sanitized with DOMPurify on both write (API) and read (render) paths.
- **Internal API Protection**: The email relay endpoint is secured with `INTERNAL_API_SECRET` to prevent open relay abuse.
- **Cron Protection**: Cron endpoints require a `CRON_SECRET` Bearer token and fail closed if the secret is not configured.
- **Admin Route Defense-in-Depth**: Admin routes are protected at three layers — Middleware, Server Component layout verification, and API route handler checks.

### Authentication Security

- **PKCE Flow**: Supabase Auth uses the PKCE (Proof Key for Code Exchange) flow for secure token exchange.
- **OTP Verification**: 8-digit OTP codes for both account verification and password reset.
- **Suspended Account Handling**: Suspended users are detected and blocked at the middleware level on all protected routes.
- **Session Refresh**: Middleware refreshes Supabase sessions on every request to prevent stale tokens.

### Environment Isolation

- Server-only secrets (`SUPABASE_SERVICE_ROLE_KEY`, `INTERNAL_API_SECRET`, `SMTP_*`, `CRON_SECRET`) are never exposed to the browser.
- `NEXT_PUBLIC_*` prefix is used exclusively for variables safe for client exposure.

---

## Future Improvements

- **Rate Limiting**: Add API-level rate limiting on authentication and form submission endpoints.
- **Read-Time Sanitization**: Add DOMPurify sanitization at render time for blog content as an additional XSS defense layer.
- **File Upload Validation**: Enforce server-side file type and size validation on storage uploads.
- **Password Policy**: Implement server-side password strength requirements beyond the current client-side check.
- **Protocol Validation**: Validate social links and registration URLs against `javascript:` protocol injection.
- **Testing**: Add unit tests and integration tests for API routes and critical workflows.
- **Internationalization**: Support for Nepali language content.
- **Notifications**: Real-time push notifications via Supabase Realtime.

---

**© 2026 GYAN — Global Youth Alliance for Nepal. Built for National Impact.**
