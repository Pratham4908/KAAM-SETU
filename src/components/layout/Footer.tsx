import { ArrowUpRight, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BRAND_TAGLINE } from '../../data/sampleLandingData'
import { BrandLogo } from '../common/BrandLogo'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-white/10 bg-[#050914] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Vision */}
          <div className="lg:col-span-5">
            <Link to="/" className="inline-block" aria-label="KAAM-SETU Home">
              <BrandLogo showTagline />
            </Link>

            <p className="mt-4 text-sm font-semibold text-orange-300">
              “{BRAND_TAGLINE}”
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              Building Bharat’s digital bridge for skilled tradespeople, technicians,
              contractors, and households — bringing verifiable identity, portfolio dignity,
              and trustworthy work discovery together.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0B1429] px-3.5 py-2 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Milestone 1 · Frontend Foundation &amp; Landing Showcase</span>
            </div>
          </div>

          {/* Navigation columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-display text-xs font-bold tracking-wider text-white uppercase">
                Landing Sections
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/#categories" className="text-slate-400 transition hover:text-white">
                    Worker Categories
                  </Link>
                </li>
                <li>
                  <Link to="/#how-it-works" className="text-slate-400 transition hover:text-white">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link to="/#featured-workers" className="text-slate-400 transition hover:text-white">
                    Featured Workers
                  </Link>
                </li>
                <li>
                  <Link to="/#cta" className="text-slate-400 transition hover:text-white">
                    Join KAAM-SETU
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold tracking-wider text-white uppercase">
                Upcoming Modules
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    to="/workers"
                    className="inline-flex items-center gap-1 text-slate-400 transition hover:text-white"
                  >
                    Worker Directory
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link
                    to="/jobs"
                    className="inline-flex items-center gap-1 text-slate-400 transition hover:text-white"
                  >
                    Job Marketplace
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register?role=worker"
                    className="inline-flex items-center gap-1 text-slate-400 transition hover:text-white"
                  >
                    Worker Registration
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register?role=customer"
                    className="inline-flex items-center gap-1 text-slate-400 transition hover:text-white"
                  >
                    Customer Onboarding
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-display text-xs font-bold tracking-wider text-white uppercase">
                Account Access
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/login" className="text-slate-400 transition hover:text-white">
                    Sign In (Preview)
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="text-slate-400 transition hover:text-white">
                    Create Account (Preview)
                  </Link>
                </li>
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                Sample worker profiles shown on the landing page are demonstration fixtures
                for Milestone 1 prior to Supabase backend integration.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {currentYear} KAAM-SETU. Built for India’s Skilled Workforce.</p>
          <p className="font-mono text-[11px] text-slate-400">
            React + TypeScript + Tailwind CSS · Milestone 1
          </p>
        </div>
      </div>
    </footer>
  )
}
