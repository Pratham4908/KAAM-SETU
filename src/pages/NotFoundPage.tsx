import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center px-4 py-20">
      <div className="max-w-lg rounded-3xl border border-white/15 bg-[#0B1429]/95 p-8 text-center shadow-2xl sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-orange-500/30 bg-orange-500/15 text-orange-400">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="font-mono mt-5 text-xs font-semibold tracking-widest text-orange-300 uppercase">
          Error 404
        </p>
        <h1 className="font-display mt-2 text-3xl font-extrabold text-white">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          The KAAM-SETU route you requested does not exist in Milestone 1. Return to the
          landing page to explore worker categories, workflows, and sample profiles.
        </p>

        <div className="mt-7 flex justify-center">
          <Link
            to="/"
            className="gradient-bg-brand inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return to Home
          </Link>
        </div>
      </div>
    </section>
  )
}
