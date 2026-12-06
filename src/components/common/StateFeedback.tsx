import { AlertTriangle, RotateCcw, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'

interface StateFeedbackProps {
  variant: 'loading' | 'empty' | 'error'
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  skeletonCount?: number
  children?: ReactNode
}

/**
 * Reusable loading, empty, and error state UI so every data view handles edge cases consistently.
 */
export function StateFeedback({
  variant,
  title,
  description,
  actionLabel,
  onAction,
  skeletonCount = 3,
}: StateFeedbackProps) {
  if (variant === 'loading') {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label={title}
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-white/10 bg-[#0D172E]/80 p-6"
          >
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-slate-800" />
              <div className="flex-1 space-y-2.5">
                <div className="h-4 w-2/3 rounded bg-slate-800" />
                <div className="h-3 w-1/2 rounded bg-slate-800/80" />
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <div className="h-3 w-full rounded bg-slate-800/70" />
              <div className="h-3 w-4/5 rounded bg-slate-800/70" />
            </div>
            <div className="mt-6 flex gap-2">
              <div className="h-6 w-20 rounded-full bg-slate-800" />
              <div className="h-6 w-24 rounded-full bg-slate-800" />
            </div>
            <div className="mt-6 h-10 w-full rounded-xl bg-slate-800" />
          </div>
        ))}
      </div>
    )
  }

  const isError = variant === 'error'
  const Icon = isError ? AlertTriangle : SearchX

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#0D172E]/85 px-6 py-12 text-center shadow-xl"
    >
      <div
        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${
          isError
            ? 'border-rose-500/30 bg-rose-500/15 text-rose-400'
            : 'border-orange-500/30 bg-orange-500/15 text-orange-400'
        }`}
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>

      <h3 className="font-display mt-5 text-xl font-bold text-white">{title}</h3>
      <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{description}</p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-orange-500/35 bg-orange-500/15 px-5 py-2.5 text-sm font-semibold text-orange-200 transition hover:bg-orange-500/25"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {actionLabel}
        </button>
      )}
    </div>
  )
}
