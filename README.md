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
- [Database Setup](#database-setup)
- [Deployment](#deployment)
- [Development Workflow](#development-workflow)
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
- Admin review workflow with status updates and in-app notifications.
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
- HTML sanitization on both write and read paths.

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
- Audit logging for admin actions (dual persistence: stdout + database).

### Rate Limiting
- API-level rate limiting on public form endpoints using Upstash Redis.
- Serverless-compatible, enforced on contact, newsletter, blog, and auth endpoints.

### Donation
- PayPal-integrated donation page with impact tiers.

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
| **Rate Limiting** | Upstash Redis |
| **Email** | Nodemailer (SMTP) |
| **PDF Generation** | jsPDF |
| **Date Utilities** | date-fns, nepali-date-converter |
| **Sanitization** | isomorphic-dompurify |
| **Testing** | Vitest |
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
- **Database triggers** — prevent privilege escalation at the database level.
- **Zustand for client state** — lightweight global store for auth state and flash messages.

---

## Project Structure

```
gyan-2.0/
├── middleware.ts          # Route protection (auth + admin guards)
├── next.config.ts         # Security headers, CSP, image domains
├── vercel.json            # Cron job configuration
├── public/img/            # Static images
│
├── src/
│   ├── app/               # Next.js App Router (pages + API routes)
│   │   ├── auth/          # Auth pages (login, register, verify, reset)
│   │   ├── admin/         # Admin panel (server-verified)
│   │   ├── api/           # API route handlers
│   │   └── ...            # Public pages (blog, events, gallery, directory, etc.)
│   │
│   ├── components/        # React components organized by feature
│   ├── hooks/             # Custom hooks (auth state)
│   ├── lib/               # Utilities, email service, Supabase clients, audit logging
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
- An **Upstash Redis** database (for rate limiting)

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

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

See `.env.local.example` for the full list of required variables with inline documentation.

### 4. Set Up the Database

Run the SQL migration files in order in the **Supabase SQL Editor**:

1. `supabase/01_schema.sql` — Core tables, indexes, and triggers
2. `supabase/02_rls_policies.sql` — Row-Level Security policies
3. `supabase/03_storage_policies.sql` — Storage buckets and access policies
4. `supabase/04_events_migration.sql` — Extended events columns
5. `supabase/05_admin_notes_migration.sql` — Admin notes on proposals
6. `supabase/06_newsletter_migration.sql` — Newsletter subscribers table
7. `supabase/07_audit_logs_migration.sql` — Audit logs table
8. `supabase/08_fix_blog_trigger.sql` — Blog trigger fix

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
| `npm run test` | Run tests with Vitest |
| `npm run test:watch` | Run tests in watch mode |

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
| `audit_logs` | Admin action and auth event audit trail |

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
2. Add all environment variables from `.env.local.example` in the Vercel project settings. Set `NEXT_PUBLIC_APP_URL` to the production domain and `NEXT_PUBLIC_ENVIRONMENT` to `production`.
3. Deploy. Vercel automatically detects Next.js and handles builds.

### Cron Job

The `vercel.json` file configures a daily cron job that transitions `upcoming` events past their date to `past` status. This endpoint is protected by a secret Bearer token.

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

## Future Improvements

- **Internationalization**: Support for Nepali language content.
- **Real-time Notifications**: Push notifications via Supabase Realtime.
- **Dynamic About Page**: Move team/partner data from static code to a database-driven admin interface.

---

**© 2026 GYAN — Global Youth Alliance for Nepal. Built for National Impact.**
