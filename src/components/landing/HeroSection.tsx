import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BRAND_TAGLINE,
  ECOSYSTEM_HIGHLIGHTS,
  SAMPLE_WORKERS,
} from '../../data/sampleLandingData'
import type { WorkerProfile } from '../../types'
import { cn } from '../../utils/cn'
import { QrIdentityBadge } from '../common/QrIdentityBadge'

interface HeroSectionProps {
  onInspectWorker: (worker: WorkerProfile) => void
}

const HERO_SHOWCASE_WORKERS = [
  SAMPLE_WORKERS[0],
  SAMPLE_WORKERS[1],
  SAMPLE_WORKERS[4],
]

export function HeroSection({ onInspectWorker }: HeroSectionProps) {
  const [selectedHeroIdx, setSelectedHeroIdx] = useState(0)
  const activeWorker = HERO_SHOWCASE_WORKERS[selectedHeroIdx] ?? SAMPLE_WORKERS[0]

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#060B18]">
      {/* Atmospheric glows + subtle grid */}
      <div className="bg-setu-grid pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 -left-32 h-[420px] w-[420px] rounded-full bg-orange-500/18 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -right-32 h-[440px] w-[440px] rounded-full bg-pink-500/16 blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy & Primary Actions */}
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-xs font-semibold text-orange-200">
              <Sparkles className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              <span>Bharat’s Digital Workforce Ecosystem</span>
              <span className="hidden text-orange-400/70 sm:inline">•</span>
              <span className="hidden text-slate-300 sm:inline">Milestone 1 Showcase</span>
            </div>

            <h1 className="font-display mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              Har Hunar Ki Pehchaan.{' '}
              <span className="gradient-text-brand block sm:inline">
                Har Worker Ko Kaam.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              India’s informal workforce builds our homes, factories, and cities—yet often lacks
              a trusted digital identity or portfolio. <strong className="font-semibold text-white">KAAM-SETU</strong>{' '}
              bridges skilled workers with homeowners, contractors, and businesses through
              verifiable <span className="text-orange-300">QR KAAM-IDs</span>, work portfolios,
              and transparent discovery.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                to="/register?role=worker"
                className="gradient-bg-brand inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-orange-500/25 transition hover:-translate-y-0.5 hover:shadow-orange-500/40 sm:text-base"
              >
                Create Worker Identity
                <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
              </Link>

              <Link
                to="/#featured-workers"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#0D172E]/85 px-6 py-3.5 text-sm font-semibold text-slate-100 transition hover:border-orange-400/40 hover:bg-[#13203D] sm:text-base"
              >
                <Briefcase className="h-4.5 w-4.5 text-orange-400" aria-hidden="true" />
                Explore Skilled Workers
              </Link>
            </div>

            {/* Honest value pillars */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-slate-400 sm:text-sm">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Portable Skill Identity
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <QrCode className="h-4 w-4 text-orange-400" aria-hidden="true" />
                QR-Ready Worker Profiles
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <BadgeCheck className="h-4 w-4 text-pink-400" aria-hidden="true" />
                Built for Workers &amp; Customers
              </span>
            </div>
          </div>

          {/* Right Interactive Live Sample KAAM-ID Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div
                aria-hidden="true"
                className="animate-pulse-glow absolute -inset-1 rounded-3xl bg-gradient-to-tr from-orange-500/35 via-rose-500/25 to-pink-500/35 blur-xl"
              />

              <div className="relative rounded-3xl border border-white/15 bg-[#0B1429]/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
                {/* Interactive sample trade switcher */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-orange-300 uppercase">
                      Interactive Preview · Sample KAAM-ID
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Switch trades to inspect digital worker identity
                    </p>
                  </div>
                  <div className="flex gap-1.5" role="group" aria-label="Sample KAAM-ID trade switcher">
                    {HERO_SHOWCASE_WORKERS.map((worker, index) => (
                      <button
                        key={worker.id}
                        type="button"
                        onClick={() => setSelectedHeroIdx(index)}
                        className={cn(
                          'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition',
                          selectedHeroIdx === index
                            ? 'bg-orange-500 text-white shadow-sm'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                        )}
                      >
                        {worker.city}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Worker Header */}
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={cn(
                        'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-lg font-extrabold text-white shadow-lg',
                        activeWorker.avatarGradient
                      )}
                    >
                      {activeWorker.initials}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-bold text-white">
                          {activeWorker.name}
                        </h2>
                        <BadgeCheck className="h-4.5 w-4.5 text-emerald-400" aria-label="Sample verified badge" />
                      </div>
                      <p className="text-sm font-medium text-orange-300">{activeWorker.tradeTitle}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {activeWorker.city}, {activeWorker.state}
                      </p>
                    </div>
                  </div>

                  <QrIdentityBadge kaamId={activeWorker.kaamId} size="sm" />
                </div>

                {/* Metrics row */}
                <div className="mt-5 grid grid-cols-3 gap-2.5 rounded-2xl border border-white/10 bg-[#070D1C] p-3">
                  <div>
                    <p className="text-[11px] text-slate-400">Experience</p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      {activeWorker.experienceYears} Years
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Sample Rating</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-bold text-white">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      {activeWorker.rating.toFixed(1)}
                      <span className="text-xs font-normal text-slate-400">
                        ({activeWorker.reviewCount})
                      </span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Base Rate</p>
                    <p className="mt-0.5 text-sm font-bold text-orange-300">
                      ₹{activeWorker.dailyRateInr}/day
                    </p>
                  </div>
                </div>

                {/* Skills */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {activeWorker.skills.slice(0, 3).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Recent Highlight */}
                <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-3 text-xs leading-relaxed text-slate-300">
                  <span className="font-semibold text-emerald-300">Sample Work Highlight: </span>
                  {activeWorker.recentHighlight}
                </div>

                {/* Card footer */}
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div>
                    <span className="block text-[10px] tracking-wider text-slate-400 uppercase">
                      Digital ID Ref
                    </span>
                    <span className="font-mono text-xs font-semibold text-white">
                      {activeWorker.kaamId}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectWorker(activeWorker)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-orange-500/35 bg-orange-500/15 px-3.5 py-2 text-xs font-semibold text-orange-200 transition hover:bg-orange-500/25 hover:text-white"
                  >
                    Inspect Full ID
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ecosystem Highlight Strip */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ECOSYSTEM_HIGHLIGHTS.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/10 bg-[#0B1429]/80 p-5 transition hover:border-orange-500/30 hover:bg-[#0E1A34]"
            >
              <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                {item.label}
              </p>
              <p className="font-display mt-1.5 text-xl font-extrabold text-white">
                {item.value}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.detail}</p>
            </div>
          ))}
        </div>

        <p className="sr-only">{BRAND_TAGLINE}</p>
      </div>
    </section>
  )
}
