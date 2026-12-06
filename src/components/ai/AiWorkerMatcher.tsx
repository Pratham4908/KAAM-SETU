import { Sparkles, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext'
import { recommendWorkersWithAi } from '../../services/geminiService'
import type { AiWorkerRecommendationResult, WorkerProfile } from '../../types'

interface AiWorkerMatcherProps {
  workers: WorkerProfile[]
}

export function AiWorkerMatcher({ workers }: AiWorkerMatcherProps) {
  const { locale } = useLanguage()
  const [requirement, setRequirement] = useState('')
  const [isMatching, setIsMatching] = useState(false)
  const [result, setResult] = useState<AiWorkerRecommendationResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleMatch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    if (requirement.trim().length < 3) {
      setError('Enter a trade or work requirement (e.g. "plumber" or "2BHK wiring in Pune").')
      return
    }
    if (workers.length === 0) {
      setError('No registered workers are available in the directory yet.')
      return
    }

    setIsMatching(true)
    try {
      const response = await recommendWorkersWithAi(requirement, workers, locale)
      setResult(response)
    } catch {
      setError('Unable to compute AI worker recommendations right now.')
    } finally {
      setIsMatching(false)
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-pink-500/25 bg-gradient-to-r from-[#0F1B36] via-[#0B1429] to-[#1A132F] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4.5 w-4.5 text-pink-400" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-white">
            AI Worker Skill Matcher
          </h2>
        </div>
        {result && (
          <button
            type="button"
            onClick={() => setResult(null)}
            className="inline-flex cursor-pointer items-center gap-1 text-xs text-slate-300 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear AI Match
          </button>
        )}
      </div>

      <p className="mt-1 text-xs text-slate-300">
        Describe your project requirement in plain language to rank matching workers by trade fit,
        skills, portfolio proof, and availability.
      </p>

      <form onSubmit={(e) => void handleMatch(e)} className="mt-3 flex flex-col gap-2.5 sm:flex-row">
        <label htmlFor="ai-worker-req-input" className="sr-only">
          Describe project requirement for AI worker recommendation
        </label>
        <input
          id="ai-worker-req-input"
          type="text"
          value={requirement}
          onChange={(e) => setRequirement(e.target.value)}
          placeholder="e.g. Need experienced electrician in Pune for concealed wiring and MCB panel..."
          className="flex-1 rounded-xl border border-white/12 bg-[#060B18] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-pink-500/60 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isMatching}
          className="gradient-bg-brand inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-pink-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {isMatching ? 'Matching...' : 'Recommend Workers'}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-2.5 text-xs text-rose-300">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-200">{result.summary}</span>
            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-pink-200">
              {result.source === 'gemini-2.5-flash'
                ? 'Powered by Gemini 2.5 Flash'
                : 'Smart Local Skill Matcher'}
            </span>
          </div>

          {result.recommendations.length === 0 ? (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-xs text-amber-200">
              No workers matched this trade or skill query among the currently registered profiles.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {result.recommendations.map((rec) => {
                const worker = workers.find((w) => w.id === rec.workerId)
                if (!worker) return null
                return (
                  <div
                    key={rec.workerId}
                    className="flex items-start justify-between gap-3 rounded-xl border border-pink-500/25 bg-[#060B18]/90 p-3.5"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/worker/${worker.id}`}
                        className="font-display block truncate text-sm font-bold text-white hover:text-orange-300"
                      >
                        {worker.name}
                      </Link>
                      <p className="text-xs font-medium text-orange-300">
                        {worker.tradeTitle} · ₹{worker.dailyRateInr}/day
                      </p>
                      <p className="mt-1 text-xs text-slate-300">{rec.reason}</p>
                    </div>
                    <span className="shrink-0 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                      {rec.matchScore}% Fit
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
