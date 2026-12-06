import { ArrowRight, CheckCircle2, Hammer, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { JOURNEY_STEPS } from '../../data/sampleLandingData'
import type { JourneyRole } from '../../types'
import { cn } from '../../utils/cn'
import { SectionHeader } from '../common/SectionHeader'

export function HowItWorksSection() {
  const [activeRole, setActiveRole] = useState<JourneyRole>('worker')
  const steps = JOURNEY_STEPS[activeRole]

  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-b border-white/10 bg-[#060B18] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Two-Sided Ecosystem"
          title="Built for Both"
          highlight="Karigars & Customers"
          description="Whether you are a skilled worker building your professional identity or a homeowner hiring for a project, every step is designed for clarity and trust."
        />

        {/* Role Journey Switcher */}
        <div className="mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label="Select user journey"
            className="inline-flex flex-wrap justify-center gap-2 rounded-2xl border border-white/10 bg-[#0B1429] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeRole === 'worker'}
              onClick={() => setActiveRole('worker')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition',
                activeRole === 'worker'
                  ? 'gradient-bg-brand text-white shadow-lg shadow-orange-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )}
            >
              <Hammer className="h-4 w-4" aria-hidden="true" />
              For Skilled Workers
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeRole === 'customer'}
              onClick={() => setActiveRole('customer')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition',
                activeRole === 'customer'
                  ? 'gradient-bg-brand text-white shadow-lg shadow-orange-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )}
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              For Customers &amp; Contractors
            </button>
          </div>
        </div>

        {/* 4-Step Cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={`${activeRole}-${step.stepNumber}`}
              className="relative flex flex-col rounded-2xl border border-white/10 bg-[#0B1429]/90 p-6 transition hover:border-orange-500/35 hover:bg-[#0F1B36]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono inline-flex h-10 w-10 items-center justify-center rounded-xl border border-orange-500/35 bg-orange-500/15 text-sm font-bold text-orange-300">
                  {step.stepNumber}
                </span>
                <span className="text-xs font-medium text-pink-300/90">
                  {step.hindiSubtitle}
                </span>
              </div>

              <h3 className="font-display mt-5 text-lg font-bold text-white">
                {step.title}
              </h3>

              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-300/90">
                {step.description}
              </p>

              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{step.outcomeBadge}</span>
              </div>

              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-10 -right-3 hidden h-0.5 w-6 bg-gradient-to-r from-orange-500/60 to-pink-500/60 lg:block"
                />
              )}
            </div>
          ))}
        </div>

        {/* Contextual CTA */}
        <div className="mt-10 flex justify-center">
          <Link
            to={activeRole === 'worker' ? '/register?role=worker' : '/register?role=customer'}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:border-orange-500/40 hover:bg-white/10"
          >
            {activeRole === 'worker'
              ? 'Preview Worker Onboarding Roadmap'
              : 'Preview Customer Hiring Roadmap'}
            <ArrowRight className="h-4 w-4 text-orange-400" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
