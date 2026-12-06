# KAAM-SETU

> **Har Hunar Ki Pehchaan. Har Worker Ko Kaam.**

KAAM-SETU is a full-stack digital identity, work portfolio, and AI-enabled employment ecosystem built for India's skilled and semi-skilled informal workforce — connecting electricians, masons, plumbers, carpenters, painters, solar/AC technicians, welders, and flooring artisans directly with homeowners and contractors.

---

## Core Architecture & Features

```mermaid
flowchart LR
  UI["React 19 + TypeScript + Tailwind CSS"] --> Auth["Supabase Auth & RLS PostgreSQL"]
  UI --> Storage["Supabase Storage (Avatars & Portfolio Evidence)"]
  UI --> EdgeFn["Supabase Edge Function: gemini-assistant"]
  EdgeFn -->|"Deno.env GEMINI_API_KEY"| Gemini["Google Gemini 2.5 Flash API"]
```

### Aligned Capabilities
1. **Digital Worker Identity & Scannable QR KAAM-ID (`/worker/:id`)**:
   - Auto-generated unique `KAAM-ID` badge (`KS-<CITY>-<CODE>`), trade specialization, skills, languages, indicative daily rate, availability toggle, and scannable ISO QR code linking directly to the worker's public profile.
   - **Trust & Verification System**: Verifiable trust tier (`KAAM-ID Verified`, `Portfolio Proven`, `Master Karigar`), trust score breakdown, and interactive **Trade Safety & Skill Check**.
2. **Rich Work Portfolio & Before/After Comparisons**:
   - Completed project cards with work category badges, duration, location, optional work video links, and interactive **Before / After photo comparison viewer** backed by Supabase Storage.
3. **Google Gemini 2.5 Flash AI Integration (via Supabase Edge Function)**:
   - **Voice & Multilingual AI Onboarding (`/register?role=worker`)**: Speak or describe work in English, Hindi, or Marathi (`SpeechRecognition` + Gemini AI structured extraction) to auto-fill trade category, skills, experience, city, and bio.
   - **AI Portfolio Assistant (`WorkerDashboardPage`)**: Polishes rough project notes into structured project summaries and verification checklists.
   - **AI Worker Skill Matcher (`/workers`, `/customer-dashboard`)**: Evaluates customer requirements against registered worker skills, experience, portfolio proof, ratings, and availability.
   - **Smart Job Fit & Application Pitch Assistant (`/jobs`)**: Scores open job fit for signed-in workers and drafts tailored cover notes with fair-rate transparency.
4. **Multilingual UI (`EN` | `हिंदी` | `मराठी`)**:
   - Instant top-bar language switcher across navigation, onboarding, discovery, and marketplace flows.
5. **Worker Discovery, Filters & Side-by-Side Comparison (`/workers`)**:
   - Search by name, trade, skill, city, or `KAAM-ID`; filter by trade category, availability, and minimum experience; sort by rating, experience, or daily rate; and compare up to `3` workers side-by-side.
6. **Jobs Marketplace, Applications & Privacy-Gated Contact Unlocking (`/jobs`, Dashboards)**:
   - Customers post scoped jobs with fair-pay benchmarks, review applications, shortlist/accept/reject applicants, bookmark saved workers, and leave ratings/reviews.
   - Private contact information (`public.user_contacts`: `email`, `mobile`) stays strictly hidden behind PostgreSQL Row Level Security until a job application reaches `accepted`.
   - Real-time **Notifications & Activity Timeline** on Worker and Customer dashboards.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Lucide React, `qrcode`
- **Backend & Security:** Supabase Auth, PostgreSQL with Row Level Security (RLS) & triggers, Supabase Storage (`avatars`), Supabase Edge Functions (`gemini-assistant` -> `gemini-2.5-flash`)
- **Testing:** Vitest + React Testing Library + `jsdom`

---

## Security Design

- No secrets or API keys are embedded in client bundles (`GEMINI_API_KEY` is read strictly server-side inside [`supabase/functions/gemini-assistant/index.ts`](supabase/functions/gemini-assistant/index.ts)).
- RLS enforces ownership and role boundaries on every exposed `public.*` table (`profiles`, `worker_profiles`, `user_contacts`, `portfolio_items`, `jobs`, `job_applications`, `saved_workers`, `reviews`).
- Database triggers (`private.enforce_application_update_rules`, `private.prevent_role_change`, `private.handle_new_user`) protect role immutability, unique mobile registration, and application state transitions.

---

## Local Setup & Verification

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure `.env.local` (ignored by Git):**
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```
3. **Optional — Deploy Gemini AI Edge Function:**
   ```bash
   supabase functions deploy gemini-assistant --no-verify-jwt
   supabase secrets set GEMINI_API_KEY=your_google_gemini_api_key
   ```
   *(When `GEMINI_API_KEY` is not yet set in Supabase Edge Function secrets, the frontend transparently falls back to deterministic local multilingual skill parsing/matching without exposing keys or failing.)*
4. **Run tests, lint, type-check, and build:**
   ```bash
   npm test
   npm run lint
   npm run build
   ```
