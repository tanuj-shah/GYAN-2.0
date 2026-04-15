<div align="center">

![GYAN Platform Backdrop](public/img/mountain.webp)

# 🏔️ GYAN 2.0

### Global Youth Alliance for Nepal

_"Connecting, Inspiring, & Channeling the global community of Nepali youth directly into the mainstream development of Nepal."_

<br />

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

![Status](https://img.shields.io/badge/status-production-success?style=flat-square)
![License](https://img.shields.io/badge/license-private-lightgrey?style=flat-square)
![Node](https://img.shields.io/badge/node-%E2%89%A518.17-43853d?style=flat-square&logo=node.js&logoColor=white)

</div>

---

<div align="center">

### 🚀 A full rewrite of the original PHP/MySQL platform — rebuilt with modern, type-safe, server-first architecture.

</div>

<br />

GYAN is a premium digital platform built to unite the global Nepali diaspora. It connects professionals, visionaries, and leaders to foster national growth through **collaboration, structured initiatives, and community-driven programs**.

---

## 📑 Table of Contents

<table>
<tr>
<td>

- [✨ Features](#-features)
- [🧰 Tech Stack](#-tech-stack)
- [🏛️ Architecture](#️-architecture)
- [📂 Project Structure](#-project-structure)

</td>
<td>

- [⚙️ Setup & Installation](#️-setup--installation)
- [🗄️ Database](#️-database)
- [🚢 Deployment](#-deployment)
- [🧑‍💻 Development Workflow](#-development-workflow)

</td>
</tr>
</table>

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 👥 Member Hub & Directory
- 🔍 Searchable directory — filter by name, country, profession
- 🧑‍💼 Dynamic profiles (bio, skills, socials, avatar)
- 🛡️ RBAC with `user` and `admin` roles
- 📊 Profile-strength indicator on dashboard

### 🎯 Vision 2035 Engine
- 📝 Structured proposal submission for nation-building ideas
- 🗂️ Categorized by sector (Policy, Technical, Visionary, Local)
- 🎯 Delegation targeting (Ministries, Municipalities, Local)
- 🔒 Private file attachments via signed URLs
- ✅ Admin review workflow + in-app notifications
- 📄 PDF export of proposals

### 📅 Events & Gallery
- 📆 Upcoming/past status with countdown timers
- ⏱️ Automatic status transitions via scheduled cron
- 🔗 Optional external registration URLs
- 🖼️ Masonry-style albums with lightbox viewer

### 📰 Insights Engine (Blog)
- 📝 TipTap rich-text editor with character count
- 🔄 Editorial workflow — Pending → Approved / Rejected
- 🔗 Author attribution & read-time estimates
- 🧼 HTML sanitization on write **and** read paths

</td>
<td width="50%" valign="top">

### 🔐 Authentication & Authorization
- 📨 Email OTP verification, password reset, PKCE
- 🛡️ Middleware-level route protection
- 🚫 Suspended-account detection platform-wide
- 🗃️ Zustand global state + Supabase `onAuthStateChange`

### 🎛️ Admin Panel
- 📊 Dashboard with real-time stats
- 👤 User management (approve · suspend · delete)
- ✅ Blog review (approve / reject)
- 📅 Event CRUD + gallery management
- 💬 Contact message management
- 🎯 Vision 2035 review, admin notes, PDF export
- 📝 Dual-persistence audit logging (stdout + DB)

### ✉️ Contact & Newsletter
- 📮 Public contact form → email admins
- 📬 Newsletter subscription with duplicate handling

### 🧱 Rate Limiting
- 🚦 Upstash Redis on public form endpoints
- ☁️ Serverless-compatible — enforced on contact, newsletter, blog, auth

### 💖 Donations
- 💳 PayPal-integrated donation page with impact tiers

</td>
</tr>
</table>

---

## 🧰 Tech Stack

<div align="center">

| 🏗️ Layer | ⚡ Technology |
|:---|:---|
| **Framework** | Next.js 16 · App Router · Server Components · Route Handlers |
| **Language** | TypeScript 5 (strict) |
| **UI** | React 19 · Tailwind CSS 4 · Swiper · TipTap |
| **State** | Zustand |
| **Forms & Validation** | React Hook Form + Zod |
| **Database** | PostgreSQL (Supabase) |
| **Auth** | Supabase Auth — email/password · OTP · PKCE |
| **Storage** | Supabase Storage — 5 buckets |
| **Rate Limiting** | Upstash Redis |
| **Email** | Nodemailer (SMTP) |
| **PDF** | jsPDF |
| **Dates** | date-fns · nepali-date-converter |
| **Sanitization** | isomorphic-dompurify |
| **Testing** | Vitest |
| **Linting** | ESLint 9 + eslint-config-next |
| **Deployment** | Vercel |

</div>

---

## 🏛️ Architecture

GYAN 2.0 follows the **Next.js App Router** architecture with a clean separation between server and client concerns:

```
                    ┌─────────────┐
                    │   Browser   │
                    └──────┬──────┘
                           │
                           ▼
              ┌───────────────────────────┐
              │  Next.js Middleware       │  ◄── auth guards
              │  (middleware.ts)          │
              └──────────────┬────────────┘
                             │
                 ┌───────────┴───────────┐
                 ▼                       ▼
       ┌──────────────────┐    ┌──────────────────┐
       │ Server Components│    │  Route Handlers  │
       │  (pages/layouts) │    │ (src/app/api/**) │
       └────────┬─────────┘    └────────┬─────────┘
                │                       │
                └───────────┬───────────┘
                            ▼
                   ┌─────────────────┐
                   │  Supabase SDK   │
                   └────────┬────────┘
         ┌──────────────────┼──────────────────┐
         ▼                  ▼                  ▼
    ┌─────────┐       ┌──────────┐       ┌──────────┐
    │  Auth   │       │ Postgres │       │ Storage  │
    │ (PKCE)  │       │ (w/ RLS) │       │ 5 buckets│
    └─────────┘       └──────────┘       └──────────┘
```

### 🧭 Key Architectural Decisions

> 🖥️ **Server Components by default** — pages fetch data on the server with the Supabase server client, minimizing client-side JavaScript.
>
> 🛣️ **Route Handlers as API layer** — all mutations go through `src/app/api/` endpoints with server-side validation and authorization.
>
> 🛡️ **Middleware for route protection** — [`middleware.ts`](middleware.ts) guards protected and admin routes before any page/API code executes.
>
> 🔐 **Row-Level Security (RLS)** — every database table enforces access control at the PostgreSQL level as defense-in-depth.
>
> 🧱 **Database triggers** — prevent privilege escalation at the database level.
>
> 🧪 **Zustand for client state** — lightweight global store for auth state and flash messages.

---

## 📂 Project Structure

```
gyan-2.0/
├── 📄 middleware.ts          → Route protection (auth + admin guards)
├── ⚙️  next.config.ts         → Security headers, CSP, image domains
├── ⏰ vercel.json             → Cron job configuration
├── 🖼️  public/img/            → Static images
│
├── 📁 src/
│   ├── 📁 app/               → Next.js App Router (pages + API)
│   │   ├── 🔐 auth/          → Login, register, verify, reset
│   │   ├── 👑 admin/         → Admin panel (server-verified)
│   │   ├── 🔌 api/           → API route handlers
│   │   └── 🌐 ...            → Public pages (blog, events, etc.)
│   │
│   ├── 🧩 components/        → Feature-organized React components
│   ├── 🪝 hooks/             → Custom hooks (auth state)
│   ├── 📚 lib/               → Utils, email, Supabase clients, audit
│   ├── 🗂️  store/             → Zustand state management
│   └── 🏷️  types/             → TypeScript interfaces (DB source of truth)
│
└── 🗄️  supabase/              → Consolidated schema.sql
```

---

## ⚙️ Setup & Installation

### 📋 Prerequisites

| Requirement | Notes |
|:---|:---|
| 🟢 **Node.js** 18.17+ | LTS recommended |
| 📦 **npm** | Ships with Node |
| ⚡ **Supabase project** | Free tier works |
| 🔴 **Upstash Redis** | Required for rate limiting |

<br />

### 1️⃣ Clone the Repository

```bash
git clone <repository-url>
cd gyan-2.0
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Configure Environment Variables

```bash
cp .env.local.example .env.local
```

> 💡 See `.env.local.example` for the full list of required variables with inline documentation.

### 4️⃣ Set Up the Database

> ⚠️ **Before running the schema**, create these five storage buckets in **Supabase Dashboard → Storage**:

| 🪣 Bucket | 👁️ Visibility |
|:---|:---:|
| `profiles` | 🌍 Public |
| `events` | 🌍 Public |
| `gallery` | 🌍 Public |
| `blogs` | 🌍 Public |
| `vision2035` | 🔒 Private |

Then run [`supabase/schema.sql`](supabase/schema.sql) in the **Supabase SQL Editor**.

> ✅ It's a single consolidated file containing all tables, indexes, functions, triggers, RLS policies, and storage policies — safe to run on a fresh Supabase project.

### 5️⃣ Run the Development Server

```bash
npm run dev
```

🔗 Open <http://localhost:3000> to view the application.

<br />

### 🧑‍🔧 Available Scripts

| Command | Description |
|:---|:---|
| 🟢 `npm run dev` | Start dev server with hot reload |
| 🏗️ `npm run build` | Create optimized production build |
| 🚀 `npm run start` | Serve production build locally |
| 🧹 `npm run lint` | Run ESLint checks |
| 🧪 `npm run test` | Run tests with Vitest |
| 👀 `npm run test:watch` | Run tests in watch mode |

---

## 🗄️ Database

Powered by **Supabase PostgreSQL** with Row-Level Security on every table.

<details>
<summary><b>📋 Core Tables</b> — click to expand</summary>

<br />

| Table | Purpose |
|:---|:---|
| 👤 `profiles` | User profiles extending Supabase Auth |
| 📅 `events` | Community events with scheduling metadata |
| 🖼️ `gallery_images` | Photo albums linked to events |
| 📝 `blogs` | User-submitted blog posts + editorial workflow |
| 📰 `news` | Admin-published news articles |
| 💬 `contact_messages` | Contact form submissions |
| 🎯 `vision_proposals` | Vision 2035 development proposals |
| 🔔 `vision_notifications` | In-app notifications for proposal updates |
| 📬 `newsletter_subscribers` | Newsletter subscriptions |
| 📝 `audit_logs` | Admin action + auth event audit trail |

</details>

<details>
<summary><b>🪣 Storage Buckets</b> — click to expand</summary>

<br />

| Bucket | Visibility | Purpose |
|:---|:---:|:---|
| `profiles` | 🌍 Public | User avatar images |
| `events` | 🌍 Public | Event cover images |
| `gallery` | 🌍 Public | Gallery photos |
| `blogs` | 🌍 Public | Blog featured images |
| `vision2035` | 🔒 **Private** | Proposal attachments (signed URLs) |

</details>

---

## 🚢 Deployment

<div align="center">

🚀 **The platform is designed for deployment on Vercel.**

</div>

### Vercel Deployment Steps

1. 🔗 Connect the repository to a Vercel project.
2. 🔑 Add all environment variables from `.env.local.example` in Vercel project settings.
   - Set `NEXT_PUBLIC_APP_URL` to the production domain.
   - Set `NEXT_PUBLIC_ENVIRONMENT` to `production`.
3. 🚀 Deploy — Vercel auto-detects Next.js.

### ⏰ Cron Job

[`vercel.json`](vercel.json) configures a daily cron that transitions `upcoming` events past their date to `past` status. The endpoint is protected by a Bearer token secret.

---

## 🧑‍💻 Development Workflow

### 🌿 Branching

- Work on feature branches and submit PRs for review.
- Run `npm run build` locally before pushing to catch type errors.

### 📐 Code Conventions

| Convention | Rule |
|:---|:---|
| 🔒 **TypeScript** | Strict mode enforced |
| 🧹 **Linting** | ESLint with Core Web Vitals + TS rules |
| 🖥️ **Components** | Server by default; `'use client'` only when needed |
| 🏷️ **Types** | Single source of truth — `src/types/index.ts` |
| 📦 **Imports** | Path alias `@/*` → `./src/*` |

### ➕ Adding a New Feature

```
1. 🗄️  Database  →  Add table/migration in supabase/ + RLS policies
2. 🏷️  Types     →  Add TypeScript interface to src/types/index.ts
3. 🔌 API       →  Create route handler in src/app/api/ with auth checks
4. 🎨 UI        →  Build page in src/app/, extract to src/components/
5. ✅ Validate  →  Zod schemas for server-side input validation
```

---

## 🔭 Future Improvements

- 🌐 **Internationalization** — Nepali language content support
- 🔔 **Real-time Notifications** — Supabase Realtime push notifications
- 🛠️ **Dynamic About Page** — Move team/partner data to a DB-driven admin interface

---

<div align="center">

<br />

**🏔️ © 2026 GYAN — Global Youth Alliance for Nepal**

_Built for National Impact._

<br />

⭐ **If this project inspires you, star the repo!** ⭐

</div>
