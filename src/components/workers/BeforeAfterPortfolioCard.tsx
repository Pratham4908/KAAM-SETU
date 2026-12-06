import { ExternalLink, Images, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { PortfolioHighlight } from '../../types'
import { cn } from '../../utils/cn'

interface BeforeAfterPortfolioCardProps {
  sample: PortfolioHighlight
  onRemove?: () => void
  isRemoving?: boolean
}

export function BeforeAfterPortfolioCard({
  sample,
  onRemove,
  isRemoving = false,
}: BeforeAfterPortfolioCardProps) {
  const [activeView, setActiveView] = useState<'split' | 'before' | 'after'>('split')
  const hasBefore = Boolean(sample.beforePhotoUrl)
  const hasAfter = Boolean(sample.afterPhotoUrl)
  const hasAnyPhoto = hasBefore || hasAfter

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#060B18] p-5">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            {sample.workCategory && (
              <span className="mb-1.5 inline-block rounded-md border border-pink-500/30 bg-pink-500/10 px-2 py-0.5 text-[10px] font-semibold text-pink-200 uppercase">
                {sample.workCategory}
              </span>
            )}
            <h3 className="font-display text-base font-bold text-white">{sample.title}</h3>
          </div>
          <span className="shrink-0 rounded-md bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-orange-300">
            {sample.duration}
          </span>
        </div>

        <p className="mt-1 text-xs text-slate-400">{sample.location}</p>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{sample.summary}</p>

        {hasAnyPhoto && (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#0B1429]/80 p-3">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-orange-200">
                <Images className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                {hasBefore && hasAfter ? 'Before & After Comparison' : 'Work Evidence Photo'}
              </span>

              {hasBefore && hasAfter && (
                <div className="flex gap-1" role="group" aria-label="Toggle before or after photo">
                  {(['split', 'before', 'after'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setActiveView(mode)}
                      className={cn(
                        'cursor-pointer rounded-md px-2 py-0.5 text-[10px] font-semibold capitalize transition',
                        activeView === mode
                          ? 'bg-orange-500 text-white'
                          : 'bg-white/5 text-slate-300 hover:text-white'
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div
              className={cn(
                'grid gap-2',
                hasBefore && hasAfter && activeView === 'split' ? 'grid-cols-2' : 'grid-cols-1'
              )}
            >
              {hasBefore && (activeView === 'split' || activeView === 'before') && (
                <figure className="overflow-hidden rounded-lg border border-white/10">
                  <img
                    src={sample.beforePhotoUrl}
                    alt={`${sample.title} before work`}
                    className="h-32 w-full object-cover"
                  />
                  <figcaption className="bg-[#060B18] px-2 py-1 text-[10px] font-semibold text-slate-300">
                    Before Work
                  </figcaption>
                </figure>
              )}

              {hasAfter && (activeView === 'split' || activeView === 'after') && (
                <figure className="overflow-hidden rounded-lg border border-emerald-500/25">
                  <img
                    src={sample.afterPhotoUrl}
                    alt={`${sample.title} after completion`}
                    className="h-32 w-full object-cover"
                  />
                  <figcaption className="bg-emerald-950/60 px-2 py-1 text-[10px] font-semibold text-emerald-300">
                    After Completion
                  </figcaption>
                </figure>
              )}
            </div>
          </div>
        )}

        {sample.videoUrl && /^https?:\/\//i.test(sample.videoUrl) && (
          <a
            href={sample.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-orange-300 hover:text-orange-200"
          >
            Watch Work Video Proof
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {onRemove && (
        <div className="mt-4 flex justify-end border-t border-white/10 pt-3">
          <button
            type="button"
            disabled={isRemoving}
            onClick={onRemove}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            {isRemoving ? 'Removing...' : 'Remove'}
          </button>
        </div>
      )}
    </div>
  )
}
