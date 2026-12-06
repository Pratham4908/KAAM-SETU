import { ArrowRight, Briefcase, QrCode } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BRAND_TAGLINE } from '../../data/sampleLandingData'

export function CtaSection() {
  return (
    <section
      id="cta"
      className="scroll-mt-20 relative overflow-hidden bg-[#060B18] py-20 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-orange-500/16 via-rose-500/14 to-pink-500/16 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-[#0D1730] via-[#0B1326] to-[#131934] p-7 shadow-2xl sm:p-12">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold tracking-widest text-orange-300 uppercase">
              {BRAND_TAGLINE}
            </p>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Ready to Build Trust Across{' '}
              <span className="gradient-text-brand">India’s Skilled Workforce?</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              KAAM-SETU is being crafted milestone by milestone—starting with this public
              experience, moving into Worker &amp; Customer onboarding, portfolios, QR identity
              cards, and a live job marketplace.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {/* Worker Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-orange-500/25 bg-[#070D1D]/90 p-6 transition hover:border-orange-500/50">
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
                  <QrCode className="h-5.5 w-5.5" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-4 text-xl font-bold text-white">
                  For Skilled Workers &amp; Karigars
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Showcase your craft, earn verified customer reviews, carry a portable QR KAAM-ID,
                  and apply directly for local opportunities.
                </p>
              </div>

              <div className="mt-6">
                <Link
                  to="/register?role=worker"
                  className="gradient-bg-brand inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition hover:-translate-y-0.5 sm:w-auto"
                >
                  Worker Onboarding Preview
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Customer / Contractor Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-pink-500/25 bg-[#070D1D]/90 p-6 transition hover:border-pink-500/50">
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-pink-500/15 text-pink-400">
                  <Briefcase className="h-5.5 w-5.5" aria-hidden="true" />
                </div>
                <h3 className="font-display mt-4 text-xl font-bold text-white">
                  For Households &amp; Contractors
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Discover skilled electricians, masons, plumbers, and technicians by trade and
                  location—with transparent work portfolios and zero middlemen.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/register?role=customer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-pink-500/40 bg-pink-500/15 px-5 py-3 text-sm font-bold text-pink-100 transition hover:bg-pink-500/25"
                >
                  Customer Onboarding Preview
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/jobs"
                  className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  Job Marketplace Info
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
