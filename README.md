# KAAM-SETU

> **Har Hunar Ki Pehchaan. Har Worker Ko Kaam.**

KAAM-SETU is a digital ecosystem connecting India's skilled workforce with households, contractors, and businesses—giving karigars verifiable digital identities (`KAAM-ID`), work portfolios, and transparent job discovery.

---

## Milestone 1 (Current Scope)

This initial milestone establishes the frontend foundation and public landing experience:

- **Responsive Dark-Navy & Warm Saffron/Coral-Pink UI** built with React, Vite, TypeScript, and Tailwind CSS v4
- **Sticky Navigation & Footer** with smooth section navigation and mobile drawer
- **Interactive Hero Showcase** featuring a switchable sample `KAAM-ID` card preview
- **8 Skilled Trade Categories** (*Bijli Mistri*, *Rajmistri*, *Plumber*, *Badhai*, *Painter & POP*, *AC & Solar*, *Welding*, *Tile & Marble*)
- **Dual-Journey "How It Works"** workflow switcher for Skilled Workers and Customers/Contractors
- **Featured Workers Showcase** with realistic Indian sample profiles, search & trade filters, loading/empty/error UI states, and an accessible **Digital ID & Sample Portfolio Modal**
- **Basic Routing** (`/`, `/workers`, `/jobs`, `/register`, `/login`, and `404` fallback) with transparent Milestone preview views

*(Dashboards, authentication, live search, and Supabase database integration are planned for upcoming milestones.)*

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing:** React Router (`react-router-dom`)
- **Icons:** Lucide React (`lucide-react`)

---

## Project Structure

```text
src/
├── components/
│   ├── common/      # BrandLogo, SectionHeader, TradeIcon, QrIdentityBadge, StateFeedback
│   ├── landing/     # HeroSection, CategoriesSection, HowItWorksSection, FeaturedWorkersSection, WorkerPreviewModal, CtaSection
│   └── layout/      # Navbar, Footer, MainLayout, ScrollManager
├── data/            # Sample worker profiles, categories, journeys, and milestone preview metadata
├── pages/           # HomePage, MilestonePreviewPage, NotFoundPage
├── types/           # TypeScript domain interfaces
└── utils/           # Class-name helper and deterministic sample QR matrix generator
```

---

## Running Locally

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Type-check and create production build
npm run build

# Run ESLint
npm run lint
```
