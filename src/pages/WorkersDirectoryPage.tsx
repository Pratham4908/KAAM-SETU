import {
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  Clock,
  ExternalLink,
  MapPin,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { StateFeedback } from '../components/common/StateFeedback'
import { WorkerAvatar } from '../components/common/WorkerAvatar'
import { useAuth } from '../context/AuthContext'
import { WORKER_CATEGORIES } from '../data/sampleLandingData'
import { useAsyncData } from '../hooks/useAsyncData'
import type {
  TradeCategoryId,
  WorkerAvailability,
  WorkerProfile,
} from '../types'
import { cn } from '../utils/cn'

const AVAILABILITY_STYLES: Record<WorkerAvailability, string> = {
  'Available This Week': 'border-emerald-500/30 bg-emerald-500/12 text-emerald-300',
  'Available Next Monday': 'border-amber-500/30 bg-amber-500/12 text-amber-300',
  'Booked Until Friday': 'border-slate-500/30 bg-slate-500/15 text-slate-300',
}

export function WorkersDirectoryPage() {
  const { user, fetchPublicWorkers, toggleSavedWorker } = useAuth()

  const {
    data: workers,
    status: viewState,
    error: errorMessage,
    refetch: loadWorkers,
  } = useAsyncData<WorkerProfile[]>(() => fetchPublicWorkers(), [], [fetchPublicWorkers])

  const [selectedCategory, setSelectedCategory] = useState<TradeCategoryId>('all')
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | WorkerAvailability>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [savingWorkerId, setSavingWorkerId] = useState<string | null>(null)

  const filteredWorkers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return workers.filter((worker) => {
      if (selectedCategory !== 'all' && worker.categoryId !== selectedCategory) {
        return false
      }
      if (availabilityFilter !== 'all' && worker.availability !== availabilityFilter) {
        return false
      }
      if (!query) return true
      const haystack = [
        worker.name,
        worker.tradeTitle,
        worker.city,
        worker.locality ?? '',
        worker.kaamId,
        ...worker.skills,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [workers, selectedCategory, availabilityFilter, searchQuery])

  const resetFilters = () => {
    setSelectedCategory('all')
    setAvailabilityFilter('all')
    setSearchQuery('')
  }

  const handleToggleSave = async (workerId: string) => {
    if (user?.role !== 'customer') return
    setSavingWorkerId(workerId)
    try {
      await toggleSavedWorker(workerId)
    } finally {
      setSavingWorkerId(null)
    }
  }

  const isCustomer = user?.role === 'customer'

  return (
    <section className="bg-setu-grid min-h-[84vh] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-orange-200 uppercase">
              <Users className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              Live Worker Directory
            </span>
            <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Find Verified <span className="gradient-text-brand">Skilled Workers</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">
              Browse registered karigars and technicians from Supabase by trade, city, availability,
              skills, and customer ratings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {!user && (
              <Link
                to="/register?role=worker"
                className="gradient-bg-brand inline-flex items-center rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 sm:text-sm"
              >
                Register as Worker
              </Link>
            )}
            <Link
              to="/#featured-workers"
              className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 sm:text-sm"
            >
              View Landing Showcase
            </Link>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-8 rounded-2xl border border-white/12 bg-[#0B1429]/95 p-4 sm:p-5">
          <div className="grid gap-3 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <label htmlFor="dir-worker-search" className="sr-only">
                Search workers by name, skill, city, or KAAM-ID
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="dir-worker-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, trade, skill, city, or KAAM-ID..."
                className="w-full rounded-xl border border-white/12 bg-[#060B18] py-2.5 pr-10 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-orange-500/60 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="dir-availability" className="sr-only">
                Filter by availability
              </label>
              <select
                id="dir-availability"
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(e.target.value as 'all' | WorkerAvailability)
                }
                className="w-full rounded-xl border border-white/12 bg-[#060B18] px-3.5 py-2.5 text-sm text-white focus:border-orange-500/60 focus:outline-none"
              >
                <option value="all">All Availability</option>
                <option value="Available This Week">Available This Week</option>
                <option value="Available Next Monday">Available Next Monday</option>
                <option value="Booked Until Friday">Booked Until Friday</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 text-xs text-slate-400 lg:col-span-3 lg:justify-end">
              <span>
                <strong className="text-white">{filteredWorkers.length}</strong> worker
                {filteredWorkers.length === 1 ? '' : 's'} found
              </span>
              {(selectedCategory !== 'all' ||
                availabilityFilter !== 'all' ||
                searchQuery) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cursor-pointer font-semibold text-orange-300 hover:text-orange-200"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={cn(
                'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
                selectedCategory === 'all'
                  ? 'gradient-bg-brand border-transparent text-white shadow-md shadow-orange-500/20'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
              )}
            >
              All Trades
            </button>
            {WORKER_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.id)}
                className={cn(
                  'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
                  selectedCategory === category.id
                    ? 'gradient-bg-brand border-transparent text-white shadow-md shadow-orange-500/20'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
                )}
              >
                {category.regionalLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="mt-8">
          {viewState === 'loading' ? (
            <StateFeedback
              variant="loading"
              title="Loading registered workers"
              description="Fetching live worker profiles from Supabase..."
              skeletonCount={6}
            />
          ) : viewState === 'error' ? (
            <StateFeedback
              variant="error"
              title="Unable to load worker directory"
              description={errorMessage ?? 'Something went wrong while fetching worker profiles.'}
              actionLabel="Retry"
              onAction={() => void loadWorkers()}
            />
          ) : workers.length === 0 ? (
            <StateFeedback
              variant="empty"
              title="No registered workers in the database yet"
              description="Be the first karigar to create a Supabase-backed worker profile, or inspect the 6 sample showcase cards on the landing page."
              actionLabel="Explore Sample Showcase"
              onAction={() => {
                window.location.href = '/#featured-workers'
              }}
            />
          ) : filteredWorkers.length === 0 ? (
            <StateFeedback
              variant="empty"
              title="No workers match your filters"
              description="Try clearing your search query, trade filter, or availability filter."
              actionLabel="Reset All Filters"
              onAction={resetFilters}
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredWorkers.map((worker) => {
                const isSaved = isCustomer && user.savedWorkerIds.includes(worker.id)

                return (
                  <article
                    key={worker.id}
                    className="flex h-full flex-col rounded-2xl border border-white/12 bg-[#0B1429]/95 p-6 transition hover:-translate-y-0.5 hover:border-orange-500/40"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <WorkerAvatar
                          name={worker.name}
                          initials={worker.initials}
                          gradient={worker.avatarGradient}
                          photoDataUrl={worker.photoDataUrl}
                          size="md"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h2 className="font-display text-lg font-bold text-white">
                              {worker.name}
                            </h2>
                            <BadgeCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                          </div>
                          <p className="text-xs font-semibold text-orange-300">
                            {worker.tradeTitle}
                          </p>
                        </div>
                      </div>

                      <span className="font-mono rounded-lg border border-white/10 bg-[#060B18] px-2 py-1 text-[11px] text-slate-300">
                        {worker.kaamId}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-300">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {[worker.locality, worker.city].filter(Boolean).join(', ')}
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

                    <p className="mt-3.5 flex-1 text-sm leading-relaxed text-slate-300">
                      {worker.bio}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-[#060B18] p-3 text-center">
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
                          {worker.reviewCount > 0 ? worker.rating.toFixed(1) : 'New'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-400">Rate</p>
                        <p className="mt-0.5 text-sm font-bold text-orange-300">
                          ₹{worker.dailyRateInr}
                        </p>
                      </div>
                    </div>

                    {worker.skills.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {worker.skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex gap-2.5 border-t border-white/10 pt-4">
                      <Link
                        to={`/worker/${worker.id}`}
                        className="gradient-bg-brand inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 sm:text-sm"
                      >
                        View Public Profile
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>

                      {isCustomer && (
                        <button
                          type="button"
                          disabled={savingWorkerId === worker.id}
                          onClick={() => void handleToggleSave(worker.id)}
                          aria-label={isSaved ? `Unsave ${worker.name}` : `Save ${worker.name}`}
                          className={cn(
                            'inline-flex cursor-pointer items-center justify-center rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition',
                            isSaved
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                              : 'border-white/15 bg-white/5 text-slate-200 hover:border-orange-500/40'
                          )}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Bookmark className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
