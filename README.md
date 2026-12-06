# KAAM-SETU

> **Har Hunar Ki Pehchaan. Har Worker Ko Kaam.**

KAAM-SETU is a digital ecosystem connecting India's skilled workforce with households, contractors, and businesses—providing verified digital identities (`KAAM-ID`), portfolios, job discovery, and customer reviews backed by Supabase.

---

## Implemented Features (Milestones 1–3)

- **Landing Experience (`/`)**: Hero with interactive sample `KAAM-ID` card, 8 Indian skilled trade categories, dual-journey workflows, featured worker showcase, and QR Digital ID modal.
- **Supabase Authentication (`/register`, `/login`)**: Real email/password registration & login for Workers and Customers, session persistence, protected role-based dashboards (`/worker-dashboard`, `/customer-dashboard`), and avatar uploads to Supabase Storage (`avatars`).
- **Worker Profiles & Directory (`/workers`, `/worker/:id`)**: Live worker search/filtering by trade, availability, city, and skills; public worker profile with `KAAM-ID`, QR identity badge, portfolio samples, and customer ratings/reviews.
- **Jobs & Applications Workflow (`/jobs`, Dashboards)**:
  - Customers post jobs (`open`, `in_progress`, `completed`, `closed`), shortlist workers, and manage incoming applications (`pending`, `shortlisted`, `accepted`, `rejected`).
  - Workers discover open jobs, submit proposals, manage portfolios & availability, and track application statuses.
  - Private contact details (`email`, `mobile` in `user_contacts`) remain hidden by PostgreSQL Row Level Security until an application is `accepted`.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router, Lucide React
- **Backend:** Supabase Auth, PostgreSQL (with strict RLS policies & triggers), Supabase Storage (`@supabase/supabase-js`)

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` (ignored by Git) with your Supabase project credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```
3. Run development, build, and lint commands:
   ```bash
   npm run dev
   npm run build
   npm run lint
   ```
