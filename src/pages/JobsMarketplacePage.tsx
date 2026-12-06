import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  PlusCircle,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { FormField, INPUT_BASE_CLASS, INPUT_ERROR_CLASS } from '../components/common/FormField'
import { StateFeedback } from '../components/common/StateFeedback'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { WORKER_CATEGORIES } from '../data/sampleLandingData'
import { useAsyncData } from '../hooks/useAsyncData'
import {
  fallbackRecommendJobPitch,
  recommendJobPitchWithAi,
} from '../services/geminiService'
import { supabaseService } from '../services/supabaseService'
import type {
  CreateApplicationInput,
  JobApplicationRecord,
  JobRecord,
  TradeCategoryId,
} from '../types'
import { cn } from '../utils/cn'
import { validateJobApplication, type FieldErrors } from '../utils/validation'

export function JobsMarketplacePage() {
  const { user } = useAuth()
  const { locale, t } = useLanguage()

  const {
    data: marketplaceData,
    setData: setMarketplaceData,
    status: viewState,
    error: errorMessage,
    refetch: loadJobsAndApplications,
  } = useAsyncData<{ jobs: JobRecord[]; applications: JobApplicationRecord[] }>(
    async () => {
      const openJobs = await supabaseService.fetchOpenJobs()
      const myApps =
        user?.role === 'worker'
          ? await supabaseService.fetchWorkerApplications(user.id)
          : []
      return { jobs: openJobs, applications: myApps }
    },
    { jobs: [], applications: [] },
    [user?.id, user?.role]
  )

  const jobs = marketplaceData.jobs
  const workerApplications = marketplaceData.applications
  const setWorkerApplications = (
    updater: (prev: JobApplicationRecord[]) => JobApplicationRecord[]
  ) => {
    setMarketplaceData((prev) => ({
      ...prev,
      applications: updater(prev.applications),
    }))
  }

  const [selectedCategory, setSelectedCategory] = useState<TradeCategoryId>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Application drawer/modal state
  const [applyingJob, setApplyingJob] = useState<JobRecord | null>(null)
  const [proposedRate, setProposedRate] = useState('')
  const [coverNote, setCoverNote] = useState('')
  const [appErrors, setAppErrors] = useState<FieldErrors<keyof CreateApplicationInput>>({})
  const [appSubmitError, setAppSubmitError] = useState<string | null>(null)
  const [isApplying, setIsApplying] = useState(false)
  const [isDraftingPitch, setIsDraftingPitch] = useState(false)
  const [pitchNotice, setPitchNotice] = useState<string | null>(null)
  const [bannerMessage, setBannerMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!applyingJob) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setApplyingJob(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [applyingJob])

  const applicationByJobId = useMemo(() => {
    const map: Record<string, JobApplicationRecord> = {}
    for (const app of workerApplications) {
      map[app.jobId] = app
    }
    return map
  }, [workerApplications])

  const filteredJobs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return jobs.filter((job) => {
      if (selectedCategory !== 'all' && job.categoryId !== selectedCategory) {
        return false
      }
      if (!query) return true
      const haystack = [
        job.title,
        job.description,
        job.city,
        job.locality,
        job.customerName,
        ...job.requiredSkills,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(query)
    })
  }, [jobs, selectedCategory, searchQuery])

  const openApplyModal = (job: JobRecord) => {
    setApplyingJob(job)
    setProposedRate(
      user?.role === 'worker' ? String(user.dailyRateInr) : String(job.budgetInr)
    )
    setCoverNote('')
    setAppErrors({})
    setAppSubmitError(null)
    setPitchNotice(null)
  }

  const handleDraftPitchWithAi = async () => {
    if (!applyingJob || user?.role !== 'worker') return
    setIsDraftingPitch(true)
    setPitchNotice(null)
    try {
      const pitch = await recommendJobPitchWithAi(user, applyingJob, locale)
      setProposedRate(String(pitch.suggestedRateInr))
      setCoverNote(pitch.coverNote)
      setAppErrors({})
      setPitchNotice(
        pitch.source === 'gemini-2.5-flash'
          ? `Drafted with Gemini 2.5 Flash (${pitch.fitScore}% fit: ${pitch.fitReason})`
          : `Drafted with Smart Pitch Assistant (${pitch.fitScore}% fit: ${pitch.fitReason})`
      )
    } finally {
      setIsDraftingPitch(false)
    }
  }

  const handleApplicationSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!applyingJob || user?.role !== 'worker') return
    setAppSubmitError(null)

    const payload: CreateApplicationInput = {
      jobId: applyingJob.id,
      coverNote,
      proposedRateInr: proposedRate.trim() === '' ? Number.NaN : Number(proposedRate),
    }

    const validationErrors = validateJobApplication(payload)
    setAppErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      return
    }

    setIsApplying(true)
    try {
      const created = await supabaseService.applyToJob(user.id, payload)
      setWorkerApplications((prev) => [created, ...prev])
      setBannerMessage(`Application submitted for "${applyingJob.title}".`)
      setApplyingJob(null)
    } catch (err) {
      setAppSubmitError(err instanceof Error ? err.message : 'Unable to submit application.')
    } finally {
      setIsApplying(false)
    }
  }

  const resetFilters = () => {
    setSelectedCategory('all')
    setSearchQuery('')
  }

  return (
    <section className="bg-setu-grid min-h-[84vh] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1 text-xs font-semibold tracking-wider text-orange-200 uppercase">
              <Briefcase className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              {t.jobs.badge}
            </span>
            <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {t.jobs.titleLead}{' '}
              <span className="gradient-text-brand">{t.jobs.titleHighlight}</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300 sm:text-base">{t.jobs.subtitle}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {user?.role === 'customer' && (
              <Link
                to="/customer-dashboard"
                className="gradient-bg-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 sm:text-sm"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Post a Job in Dashboard
              </Link>
            )}
            {user?.role === 'worker' && (
              <Link
                to="/worker-dashboard"
                className="inline-flex items-center rounded-xl border border-orange-500/35 bg-orange-500/15 px-4 py-2.5 text-xs font-semibold text-orange-100 hover:bg-orange-500/25 sm:text-sm"
              >
                My Applications ({workerApplications.length})
              </Link>
            )}
            {!user && (
              <Link
                to="/login"
                className="gradient-bg-brand inline-flex items-center rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 sm:text-sm"
              >
                Sign In to Apply or Post
              </Link>
            )}
          </div>
        </div>

        {bannerMessage && (
          <div
            role="status"
            className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-3 text-sm text-emerald-200"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{bannerMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded p-1 text-emerald-200 hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="mt-8 rounded-2xl border border-white/12 bg-[#0B1429]/95 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-md">
              <label htmlFor="jobs-search" className="sr-only">
                Search open jobs
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="jobs-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by job title, city, locality, or skill..."
                className="w-full rounded-xl border border-white/12 bg-[#060B18] py-2.5 pr-10 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-orange-500/60 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span>
                <strong className="text-white">{filteredJobs.length}</strong> open job
                {filteredJobs.length === 1 ? '' : 's'}
              </span>
              {(selectedCategory !== 'all' || searchQuery) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cursor-pointer font-semibold text-orange-300 hover:text-orange-200"
                >
                  Reset Filters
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

        {/* Job Cards */}
        <div className="mt-8">
          {viewState === 'loading' ? (
            <StateFeedback
              variant="loading"
              title="Loading open jobs"
              description="Fetching available opportunities from Supabase..."
              skeletonCount={3}
            />
          ) : viewState === 'error' ? (
            <StateFeedback
              variant="error"
              title="Unable to load jobs"
              description={errorMessage ?? 'Could not fetch open jobs.'}
              actionLabel="Retry"
              onAction={() => void loadJobsAndApplications()}
            />
          ) : filteredJobs.length === 0 ? (
            <StateFeedback
              variant="empty"
              title={
                jobs.length === 0
                  ? 'No open jobs posted yet'
                  : 'No open jobs matched your filter'
              }
              description={
                jobs.length === 0
                  ? 'Registered customers can post new job requirements directly from their Customer Dashboard.'
                  : 'Try resetting your trade filter or search keywords.'
              }
              actionLabel={jobs.length === 0 ? undefined : 'Show All Open Jobs'}
              onAction={jobs.length === 0 ? undefined : resetFilters}
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {filteredJobs.map((job) => {
                const category = WORKER_CATEGORIES.find((c) => c.id === job.categoryId)
                const existingApp = applicationByJobId[job.id]
                const isOwnJob = user?.id === job.customerId
                const workerFit =
                  user?.role === 'worker' ? fallbackRecommendJobPitch(user, job) : null

                return (
                  <article
                    key={job.id}
                    className="flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[#0B1429]/95 p-6 transition hover:border-orange-500/35"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <span className="rounded-full border border-orange-500/30 bg-orange-500/12 px-3 py-1 text-xs font-semibold text-orange-200">
                          {category?.name ?? job.categoryId}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {workerFit && (
                            <span
                              title={workerFit.fitReason}
                              className="inline-flex items-center gap-1 rounded-full border border-pink-500/35 bg-pink-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-pink-200"
                            >
                              <Sparkles className="h-3 w-3 text-pink-300" aria-hidden="true" />
                              {workerFit.fitScore}% AI Fit
                            </span>
                          )}
                          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 uppercase">
                            Open
                          </span>
                        </div>
                      </div>

                      <h2 className="font-display mt-4 text-xl font-bold text-white">
                        {job.title}
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        Posted by <strong className="text-slate-200">{job.customerName}</strong>
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                          {job.locality}, {job.city}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {job.durationLabel}
                        </span>
                        {job.preferredStartDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            Starts {job.preferredStartDate}
                          </span>
                        )}
                      </div>

                      <p className="mt-4 text-sm leading-relaxed text-slate-300">
                        {job.description}
                      </p>

                      {job.requiredSkills.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {job.requiredSkills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <div>
                        <p className="text-[11px] text-slate-400">
                          {job.budgetType === 'daily' ? 'Daily Budget' : 'Fixed Estimate'}
                        </p>
                        <p className="font-display inline-flex items-center text-lg font-extrabold text-orange-300">
                          <IndianRupee className="h-4 w-4" aria-hidden="true" />
                          {job.budgetInr.toLocaleString('en-IN')}
                          {job.budgetType === 'daily' ? '/day' : ''}
                        </p>
                      </div>

                      {user?.role === 'worker' ? (
                        existingApp ? (
                          <Link
                            to="/worker-dashboard"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200"
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Applied · {existingApp.status}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openApplyModal(job)}
                            className="gradient-bg-brand inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 sm:text-sm"
                          >
                            <Send className="h-3.5 w-3.5" aria-hidden="true" />
                            Apply Now
                          </button>
                        )
                      ) : user?.role === 'customer' ? (
                        isOwnJob ? (
                          <Link
                            to="/customer-dashboard"
                            className="rounded-xl border border-pink-500/35 bg-pink-500/15 px-4 py-2 text-xs font-semibold text-pink-200"
                          >
                            Manage in Dashboard
                          </Link>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Customer accounts post jobs
                          </span>
                        )
                      ) : (
                        <Link
                          to="/login"
                          className="rounded-xl border border-orange-500/35 bg-orange-500/15 px-4 py-2 text-xs font-semibold text-orange-200 hover:bg-orange-500/25"
                        >
                          Sign In as Worker to Apply
                        </Link>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Job Application Modal */}
      {applyingJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#02050D]/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-job-title"
          onClick={() => setApplyingJob(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl border border-white/15 bg-[#0A1328] p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setApplyingJob(null)}
              aria-label="Close application modal"
              className="absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 hover:text-white"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <p className="text-xs font-bold tracking-wider text-orange-300 uppercase">
              Submit Job Application
            </p>
            <h2 id="apply-job-title" className="font-display mt-1 text-xl font-bold text-white">
              {applyingJob.title}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {applyingJob.locality}, {applyingJob.city} · Budget: ₹
              {applyingJob.budgetInr.toLocaleString('en-IN')}
              {applyingJob.budgetType === 'daily' ? '/day' : ''}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-500/25 bg-orange-500/10 px-3.5 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 text-orange-100">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Fair-Work Guarantee: Clear written quote &amp; private contact protection
              </span>
              <button
                type="button"
                disabled={isDraftingPitch}
                onClick={() => void handleDraftPitchWithAi()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-pink-500/40 bg-pink-500/20 px-2.5 py-1 text-[11px] font-bold text-pink-100 transition hover:bg-pink-500/30 disabled:opacity-60"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {isDraftingPitch ? 'Drafting...' : 'Draft Pitch with Gemini AI'}
              </button>
            </div>

            {pitchNotice && (
              <p role="status" className="mt-2.5 text-xs font-medium text-emerald-300">
                {pitchNotice}
              </p>
            )}

            {appSubmitError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/12 px-3.5 py-2.5 text-xs text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{appSubmitError}</span>
              </div>
            )}

            <form
              onSubmit={(e) => void handleApplicationSubmit(e)}
              noValidate
              className="mt-5 space-y-4"
            >
              <FormField
                id="apply-rate"
                label={`Your Proposed ${
                  applyingJob.budgetType === 'daily' ? 'Daily Rate' : 'Total Quote'
                } (₹)`}
                required
                error={appErrors.proposedRateInr}
              >
                <input
                  id="apply-rate"
                  type="number"
                  min={200}
                  max={5000000}
                  value={proposedRate}
                  onChange={(e) => {
                    setProposedRate(e.target.value)
                    setAppErrors((prev) => ({ ...prev, proposedRateInr: undefined }))
                  }}
                  className={cn(INPUT_BASE_CLASS, appErrors.proposedRateInr && INPUT_ERROR_CLASS)}
                />
              </FormField>

              <FormField
                id="apply-cover-note"
                label="Cover Note to Customer"
                required
                error={appErrors.coverNote}
              >
                <textarea
                  id="apply-cover-note"
                  rows={4}
                  value={coverNote}
                  onChange={(e) => {
                    setCoverNote(e.target.value)
                    setAppErrors((prev) => ({ ...prev, coverNote: undefined }))
                  }}
                  placeholder="Briefly explain your relevant experience, tools, and earliest availability..."
                  className={cn(INPUT_BASE_CLASS, appErrors.coverNote && INPUT_ERROR_CLASS)}
                />
              </FormField>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyingJob(null)}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isApplying}
                  className="gradient-bg-brand inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 disabled:opacity-60 sm:text-sm"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  {isApplying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
