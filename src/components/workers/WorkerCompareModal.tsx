import { ExternalLink, Scale, Star, X } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import type { WorkerProfile } from '../../types'

interface WorkerCompareModalProps {
  workers: WorkerProfile[]
  onRemoveWorker: (workerId: string) => void
  onClose: () => void
}

export function WorkerCompareModal({
  workers,
  onRemoveWorker,
  onClose,
}: WorkerCompareModalProps) {
  useEffect(() => {
    if (workers.length === 0) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [workers.length, onClose])

  if (workers.length === 0) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02050D]/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-workers-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/15 bg-[#0A1328] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-orange-400" aria-hidden="true" />
            <h2 id="compare-workers-title" className="font-display text-xl font-bold text-white">
              Compare Workers Side-by-Side ({workers.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison dialog"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 hover:text-white"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-3 pr-4 font-semibold text-slate-400">Criteria</th>
                {workers.map((worker) => (
                  <th key={worker.id} className="min-w-[170px] px-3 py-3 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-white">{worker.name}</p>
                        <p className="font-mono text-[11px] font-normal text-slate-400">
                          {worker.kaamId}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveWorker(worker.id)}
                        aria-label={`Remove ${worker.name} from comparison`}
                        className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-slate-200">
              <tr>
                <td className="py-3 pr-4 font-medium text-slate-400">Specialization</td>
                {workers.map((w) => (
                  <td key={w.id} className="px-3 py-3 font-semibold text-orange-300">
                    {w.tradeTitle}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-slate-400">Daily Rate</td>
                {workers.map((w) => (
                  <td key={w.id} className="px-3 py-3 font-bold text-white">
                    ₹{w.dailyRateInr.toLocaleString('en-IN')} / day
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-slate-400">Experience</td>
                {workers.map((w) => (
                  <td key={w.id} className="px-3 py-3">
                    {w.experienceYears} Years
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-slate-400">Rating &amp; Reviews</td>
                {workers.map((w) => (
                  <td key={w.id} className="px-3 py-3">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      {w.reviewCount > 0 ? `${w.rating.toFixed(1)} (${w.reviewCount})` : 'New'}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-slate-400">Portfolio Proof</td>
                {workers.map((w) => (
                  <td key={w.id} className="px-3 py-3">
                    {w.portfolioSamples.length} Project{w.portfolioSamples.length === 1 ? '' : 's'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-slate-400">Availability</td>
                {workers.map((w) => (
                  <td key={w.id} className="px-3 py-3 text-emerald-300">
                    {w.availability}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-slate-400">Location</td>
                {workers.map((w) => (
                  <td key={w.id} className="px-3 py-3">
                    {[w.locality, w.city].filter(Boolean).join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-slate-400">Core Skills</td>
                {workers.map((w) => (
                  <td key={w.id} className="px-3 py-3 text-xs text-slate-300">
                    {w.skills.join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-slate-400">Profile</td>
                {workers.map((w) => (
                  <td key={w.id} className="px-3 py-3">
                    <Link
                      to={`/worker/${w.id}`}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 font-semibold text-orange-300 hover:text-orange-200"
                    >
                      Open Profile
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
