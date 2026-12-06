import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, Layers } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { MILESTONE_PREVIEWS } from '../data/sampleLandingData'

interface MilestonePreviewPageProps {
  routeKey: keyof typeof MILESTONE_PREVIEWS
}

export function MilestonePreviewPage({ routeKey }: MilestonePreviewPageProps) {
  const [searchParams] = useSearchParams()
  const roleParam = searchParams.get('role')
  const meta = MILESTONE_PREVIEWS[routeKey]

  const roleContextNote =
    routeKey === 'register' && roleParam === 'worker'
      ? 'Selected Intent: Skilled Worker / Karigar Onboarding'
      : routeKey === 'register' && roleParam === 'customer'
        ? 'Selected Intent: Customer / Contractor Onboarding'
        : null

  return (
    <section className="bg-setu-grid relative min-h-[75vh] py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 h-[320px] w-[520px] -translate-x-1/2 rounded-full bg-orange-500/12 blur-[120px]"
      />

      <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0B1429]/90 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-orange-500/40 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Landing Page
        </Link>

        <div className="mt-6 rounded-3xl border border-white/15 bg-[#0B1429]/95 p-7 shadow-2xl sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/12 px-3.5 py-1 text-xs font-semibold text-orange-200">
            <Clock3 className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
            {meta.badge}
          </div>

          {roleContextNote && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-pink-500/30 bg-pink-500/10 px-3 py-1 text-xs font-semibold text-pink-200 sm:ml-2">
              {roleContextNote}
            </p>
          )}

          <h1 className="font-display mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {meta.title}
          </h1>
          <p className="mt-3 text-base font-medium text-orange-300">{meta.subtitle}</p>
          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            {meta.description}
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-[#060B18]/85 p-5">
            <h2 className="font-display inline-flex items-center gap-2 text-sm font-bold tracking-wide text-white uppercase">
              <Layers className="h-4 w-4 text-orange-400" aria-hidden="true" />
              Planned Capabilities for This Module
            </h2>
            <ul className="mt-4 space-y-3">
              {meta.plannedFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to={meta.primaryCtaTo}
              className="gradient-bg-brand inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5"
            >
              {meta.primaryCtaLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/#featured-workers"
              className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Browse Sample Worker Cards
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
