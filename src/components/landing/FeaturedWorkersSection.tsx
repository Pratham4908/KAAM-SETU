import {
  BadgeCheck,
  Clock,
  MapPin,
  QrCode,
  Search,
  Star,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SAMPLE_WORKERS, WORKER_CATEGORIES } from '../../data/sampleLandingData'
import type { AsyncViewState, TradeCategoryId, WorkerProfile } from '../../types'
import { cn } from '../../utils/cn'
import { SectionHeader } from '../common/SectionHeader'
import { StateFeedback } from '../common/StateFeedback'

interface FeaturedWorkersSectionProps {
  selectedCategory: TradeCategoryId
  onChangeCategory: (categoryId: TradeCategoryId) => void
  onSelectWorker: (worker: WorkerProfile) => void
  viewState?: AsyncViewState
  onRetry?: () => void
}

const AVAILABILITY_STYLES: Record<WorkerProfile['availability'], string> = {
  'Available This Week': 'border-emerald-500/30 bg-emerald-500/12 text-emerald-300',
  'Available Next Monday': 'border-amber-500/30 bg-amber-500/12 text-amber-300',
  'Booked Until Friday': 'border-slate-500/30 bg-slate-500/15 text-slate-300',
}

export function FeaturedWorkersSection({
  selectedCategory,
  onChangeCategory,
  onSelectWorker,
  viewState = 'ready',
  onRetry,
}: FeaturedWorkersSectionProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredWorkers = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return SAMPLE_WORKERS.filter((worker) => {
      const matchesCategory =
        selectedCategory === 'all' || worker.categoryId === selectedCategory

      if (!matchesCategory) return false
      if (!normalizedQuery) return true

      const searchableText = [
        worker.name,
        worker.tradeTitle,
        worker.city,
        worker.state,
        worker.kaamId,
        ...worker.skills,
      ]
        .join(' ')
        .toLowerCase()

      return searchableText.includes(normalizedQuery)
    })
  }, [selectedCategory, searchQuery])

  const resetFilters = () => {
    onChangeCategory('all')
    setSearchQuery('')
  }

  return (
    <section
      id="featured-workers"
      className="scroll-mt-20 border-b border-white/10 bg-[#070D1D] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Featured Workers · Sample Profiles"
          title="Meet Skilled Talent"
          highlight="With Digital Pehchaan"
          description="Explore realistic Indian worker profiles demonstrating how skills, work history, daily rates, and QR KAAM-IDs appear on the platform."
        />

        {/* Interactive Search & Trade Filter Controls */}
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#0B1429]/90 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-md">
              <label htmlFor="worker-showcase-search" className="sr-only">
                Search sample workers by name, city, or skill
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="worker-showcase-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by name, city, or skill (e.g. Jaipur, Solar, CPVC)..."
                className="w-full rounded-xl border border-white/10 bg-[#060B18] py-2.5 pr-10 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-orange-500/60 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
              <span>
                Showing <strong className="text-white">{filteredWorkers.length}</strong> of{' '}
                {SAMPLE_WORKERS.length} sample profiles
              </span>
              {(selectedCategory !== 'all' || searchQuery) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cursor-pointer font-semibold text-orange-300 transition hover:text-orange-200"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Trade Filter Chips */}
          <div
            className="mt-4 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter featured workers by trade"
          >
            <button
              type="button"
              onClick={() => onChangeCategory('all')}
              aria-pressed={selectedCategory === 'all'}
              className={cn(
                'cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition',
                selectedCategory === 'all'
                  ? 'gradient-bg-brand border-transparent text-white shadow-md shadow-orange-500/20'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:text-white'
              )}
            >
              All Trades
            </button>

            {WORKER_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => onChangeCategory(category.id)}
                aria-pressed={selectedCategory === category.id}
                className={cn(
                  'cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition',
                  selectedCategory === category.id
                    ? 'gradient-bg-brand border-transparent text-white shadow-md shadow-orange-500/20'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:text-white'
                )}
              >
                {category.regionalLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Worker Grid / Loading / Empty / Error States */}
        <div className="mt-8">
          {viewState === 'loading' ? (
            <StateFeedback
              variant="loading"
              title="Loading skilled worker profiles"
              description="Preparing verified worker showcase cards..."
              skeletonCount={3}
            />
          ) : viewState === 'error' ? (
            <StateFeedback
              variant="error"
              title="Unable to load worker showcase"
              description="Something interrupted loading the sample worker profiles. Please try again."
              actionLabel="Retry Loading"
              onAction={onRetry ?? resetFilters}
            />
          ) : filteredWorkers.length === 0 ? (
            <StateFeedback
              variant="empty"
              title="No sample worker matched this filter"
              description="This Milestone 1 preview includes 6 sample worker profiles across core trades. Reset your filter to view all showcased workers, or visit the directory roadmap."
              actionLabel="Show All Sample Workers"
              onAction={resetFilters}
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredWorkers.map((worker) => (
                <article
                  key={worker.id}
                  className="group flex h-full flex-col rounded-2xl border border-white/10 bg-[#0B1429]/95 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-orange-500/40 hover:bg-[#101C37] hover:shadow-xl hover:shadow-orange-950/30"
                >
                  {/* Card Top Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={cn(
                          'flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-base font-extrabold text-white shadow-lg',
                          worker.avatarGradient
                        )}
                      >
                        {worker.initials}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-display text-lg font-bold text-white">
                            {worker.name}
                          </h3>
                          <BadgeCheck
                            className="h-4 w-4 shrink-0 text-emerald-400"
                            aria-label="Sample verified skill badge"
                          />
                        </div>
                        <p className="text-xs font-semibold text-orange-300">
                          {worker.tradeTitle}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono rounded-lg border border-white/10 bg-[#060B18] px-2 py-1 text-[11px] font-medium text-slate-300">
                      {worker.kaamId}
                    </span>
                  </div>

                  {/* Location + Availability */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {worker.city}, {worker.state}
                    </span>

                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                        AVAILABILITY_STYLES[worker.availability]
                      )}
                    >
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {worker.availability}
                    </span>
                  </div>

                  {/* Bio */}
                  <p className="mt-4 text-sm leading-relaxed text-slate-300/90">
                    {worker.bio}
                  </p>

                  {/* Stats Strip */}
                  <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-[#060B18]/85 p-3 text-center">
                    <div>
                      <p className="text-[11px] text-slate-400">Experience</p>
                      <p className="mt-0.5 text-sm font-bold text-white">
                        {worker.experienceYears} yrs
                      </p>
                    </div>
                    <div className="border-x border-white/10">
                      <p className="text-[11px] text-slate-400">Rating</p>
                      <p className="mt-0.5 inline-flex items-center justify-center gap-1 text-sm font-bold text-white">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {worker.rating.toFixed(1)}
                        <span className="text-[11px] font-normal text-slate-400">
                          ({worker.reviewCount})
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Daily Rate</p>
                      <p className="mt-0.5 text-sm font-bold text-orange-300">
                        ₹{worker.dailyRateInr}
                      </p>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {worker.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                      >
                        {skill}
                      </span>
                    ))}
                    {worker.skills.length > 3 && (
                      <span className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-400">
                        +{worker.skills.length - 3} more
                      </span>
                    )}
                  </div>

                  {/* Highlight */}
                  <p className="mt-4 flex-1 border-t border-white/10 pt-3.5 text-xs leading-relaxed text-slate-400">
                    <span className="font-semibold text-slate-200">Recent work: </span>
                    {worker.recentHighlight}
                  </p>

                  {/* Card Action */}
                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectWorker(worker)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-orange-500/35 bg-orange-500/12 px-3 py-2.5 text-xs font-semibold text-orange-200 transition group-hover:border-orange-500/55 group-hover:bg-orange-500/20 group-hover:text-white sm:text-sm"
                    >
                      <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Quick QR ID
                    </button>
                    <Link
                      to={`/worker/${worker.id}`}
                      className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-100 transition hover:border-orange-500/40 hover:bg-white/10 sm:text-sm"
                    >
                      Public Profile
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Bottom link to upcoming directory route */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0B1429]/70 px-6 py-5 sm:flex-row">
          <p className="text-sm text-slate-300">
            Want to see what’s planned for city-level worker filtering, reviews, and live hiring?
          </p>
          <Link
            to="/workers"
            className="shrink-0 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:border-orange-500/40 hover:bg-white/10"
          >
            View Directory Roadmap
          </Link>
        </div>
      </div>
    </section>
  )
}
