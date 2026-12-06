import {
  BadgeCheck,
  Briefcase,
  Globe,
  Info,
  MapPin,
  Star,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import type { WorkerProfile } from '../../types'
import { cn } from '../../utils/cn'
import { QrIdentityBadge } from '../common/QrIdentityBadge'

interface WorkerPreviewModalProps {
  worker: WorkerProfile | null
  onClose: () => void
}

export function WorkerPreviewModal({ worker, onClose }: WorkerPreviewModalProps) {
  useEffect(() => {
    if (!worker) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [worker, onClose])

  if (!worker) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02050D]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="worker-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0A1328] p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close worker identity preview"
          className="absolute top-5 right-5 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </button>

        {/* Honest Milestone 1 Sample Notice */}
        <div className="mr-10 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/12 px-3.5 py-1 text-xs font-semibold text-orange-200">
          <Info className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
          Sample Digital Identity Preview (Milestone 1)
        </div>

        {/* Identity Card Header */}
        <div className="mt-5 flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-[#060B18] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                'flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-xl font-extrabold text-white shadow-lg',
                worker.avatarGradient
              )}
            >
              {worker.initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="worker-modal-title" className="font-display text-xl font-extrabold text-white">
                  {worker.name}
                </h2>
                <BadgeCheck className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-orange-300">{worker.tradeTitle}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {worker.city}, {worker.state}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {worker.rating.toFixed(1)} ({worker.reviewCount} sample reviews)
                </span>
              </div>
              <p className="font-mono mt-2 text-xs text-slate-400">
                KAAM-ID: <span className="text-white">{worker.kaamId}</span> ·{' '}
                <span className="text-emerald-300">{worker.verifiedSkillBadge}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start sm:items-center">
            <QrIdentityBadge
              kaamId={worker.kaamId}
              profilePath={`/worker/${worker.id}`}
              size="md"
            />
            <span className="mt-1.5 text-[10px] font-medium tracking-wider text-slate-400 uppercase">
              Sample QR Card
            </span>
          </div>
        </div>

        {/* Summary & Languages */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#0D1832] p-3.5">
            <p className="text-xs text-slate-400">Experience</p>
            <p className="mt-1 text-base font-bold text-white">{worker.experienceYears} Years</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0D1832] p-3.5">
            <p className="text-xs text-slate-400">Typical Daily Rate</p>
            <p className="mt-1 text-base font-bold text-orange-300">₹{worker.dailyRateInr} / day</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#0D1832] p-3.5">
            <p className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              Languages
            </p>
            <p className="mt-1 text-sm font-semibold text-white">{worker.languages.join(', ')}</p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-300">{worker.bio}</p>

        {/* Skills */}
        <div className="mt-5">
          <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
            Core Trade Skills
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {worker.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Sample Portfolio */}
        <div className="mt-6">
          <h3 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-400 uppercase">
            <Briefcase className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
            Sample Work Portfolio
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {worker.portfolioSamples.map((sample) => (
              <div
                key={sample.title}
                className="rounded-xl border border-white/10 bg-[#060B18]/90 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-white">{sample.title}</h4>
                  <span className="shrink-0 rounded-md bg-orange-500/15 px-2 py-0.5 text-[11px] font-semibold text-orange-300">
                    {sample.duration}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{sample.location}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{sample.summary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer note & actions */}
        <div className="mt-6 flex flex-col items-stretch justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-400">
            Scan the QR badge or open the full profile to view KAAM-ID portfolio evidence.
          </p>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Close
            </button>
            <Link
              to={`/worker/${worker.id}`}
              onClick={onClose}
              className="gradient-bg-brand rounded-xl px-4 py-2 text-center text-sm font-semibold text-white shadow-lg shadow-orange-500/20"
            >
              Open Full Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
