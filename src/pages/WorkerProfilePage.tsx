import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Globe,
  MapPin,
  MessageSquarePlus,
  ShieldCheck,
  Star,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FormField, INPUT_BASE_CLASS, INPUT_ERROR_CLASS } from '../components/common/FormField'
import { QrIdentityBadge } from '../components/common/QrIdentityBadge'
import { StateFeedback } from '../components/common/StateFeedback'
import { WorkerAvatar } from '../components/common/WorkerAvatar'
import { BeforeAfterPortfolioCard } from '../components/workers/BeforeAfterPortfolioCard'
import { useAuth } from '../context/AuthContext'
import { WORKER_CATEGORIES } from '../data/sampleLandingData'
import { useAsyncData } from '../hooks/useAsyncData'
import { supabaseService } from '../services/supabaseService'
import type { WorkerAvailability, WorkerProfile } from '../types'
import { cn } from '../utils/cn'
import { computeWorkerTrustSummary } from '../utils/trustScore'
import { validateReviewInput, type FieldErrors } from '../utils/validation'

const AVAILABILITY_STYLES: Record<WorkerAvailability, string> = {
  'Available This Week': 'border-emerald-500/30 bg-emerald-500/12 text-emerald-300',
  'Available Next Monday': 'border-amber-500/30 bg-amber-500/12 text-amber-300',
  'Booked Until Friday': 'border-slate-500/30 bg-slate-500/15 text-slate-300',
}

export function WorkerProfilePage() {
  const { id } = useParams<{ id: string }>()
  return <WorkerProfileContent key={id ?? 'missing'} id={id} />
}

function WorkerProfileContent({ id }: { id?: string }) {
  const navigate = useNavigate()
  const { user, fetchPublicWorkerById, toggleSavedWorker } = useAuth()

  const {
    data: worker,
    status: viewState,
    error: errorMessage,
    refetch: loadWorker,
  } = useAsyncData<WorkerProfile | null>(
    async () => {
      if (!id) return null
      return fetchPublicWorkerById(id)
    },
    null,
    [id, fetchPublicWorkerById]
  )

  const existingCustomerReview =
    worker?.reviews && user?.role === 'customer'
      ? worker.reviews.find((r) => r.customerId === user.id)
      : undefined

  // Customer review state
  const [rating, setRating] = useState<number | null>(null)
  const [comment, setComment] = useState<string | null>(null)
  const [reviewErrors, setReviewErrors] = useState<FieldErrors<'rating' | 'comment'>>({})
  const [reviewSubmitError, setReviewSubmitError] = useState<string | null>(null)
  const [reviewBanner, setReviewBanner] = useState<string | null>(null)
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [isSavingWorker, setIsSavingWorker] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [copiedLink, setCopiedLink] = useState(false)

  const activeRating = rating ?? existingCustomerReview?.rating ?? 5
  const activeComment = comment ?? existingCustomerReview?.comment ?? ''

  if (viewState === 'loading') {
    return (
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <StateFeedback
          variant="loading"
          title="Loading worker profile"
          description="Fetching KAAM-ID, portfolio, and verified reviews..."
          skeletonCount={3}
        />
      </section>
    )
  }

  if (viewState === 'error') {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <StateFeedback
          variant="error"
          title="Failed to load worker profile"
          description={errorMessage ?? 'Something went wrong.'}
          actionLabel="Retry"
          onAction={() => void loadWorker()}
        />
      </section>
    )
  }

  if (!worker) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <StateFeedback
          variant="empty"
          title="Worker profile not found"
          description="This worker profile ID does not exist in our directory."
          actionLabel="Browse Worker Directory"
          onAction={() => navigate('/workers')}
        />
      </section>
    )
  }

  const category = WORKER_CATEGORIES.find((c) => c.id === worker.categoryId)
  const isOwner = user?.role === 'worker' && user.id === worker.id
  const isCustomer = user?.role === 'customer'
  const isSaved = isCustomer && user.savedWorkerIds.includes(worker.id)
  const canPersistActions = Boolean(worker.isLiveSupabase)

  const formattedLocation = [worker.locality, worker.city, worker.state]
    .filter(Boolean)
    .join(', ')
  const trustSummary = computeWorkerTrustSummary(worker)

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}/worker/${worker.id}`
    try {
      await navigator.clipboard?.writeText(shareUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2500)
    } catch {
      setCopiedLink(false)
    }
  }

  const handleToggleSave = async () => {
    if (!isCustomer || !canPersistActions) return
    setSaveError(null)
    setIsSavingWorker(true)
    try {
      await toggleSavedWorker(worker.id)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to update saved worker.')
    } finally {
      setIsSavingWorker(false)
    }
  }

  const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isCustomer || !canPersistActions) return
    setReviewSubmitError(null)
    setReviewBanner(null)

    const validationErrors = validateReviewInput({
      workerId: worker.id,
      rating: activeRating,
      comment: activeComment,
    })
    setReviewErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      return
    }

    setIsSubmittingReview(true)
    try {
      await supabaseService.upsertWorkerReview(user.id, {
        workerId: worker.id,
        rating: activeRating,
        comment: activeComment,
      })
      setReviewBanner('Your review has been saved.')
      loadWorker()
    } catch (err) {
      setReviewSubmitError(err instanceof Error ? err.message : 'Unable to save review.')
    } finally {
      setIsSubmittingReview(false)
    }
  }

  return (
    <section className="bg-setu-grid min-h-[82vh] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={canPersistActions ? '/workers' : '/#featured-workers'}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0B1429]/90 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-orange-500/40 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {canPersistActions ? 'Back to Worker Directory' : 'Back to Featured Workers'}
          </Link>

          <div className="flex flex-wrap gap-2.5">
            {isOwner && (
              <Link
                to="/worker-dashboard"
                className="gradient-bg-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-lg shadow-orange-500/20"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit in Dashboard
              </Link>
            )}

            {isCustomer && canPersistActions && (
              <button
                type="button"
                disabled={isSavingWorker}
                onClick={() => void handleToggleSave()}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
                  isSaved
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-orange-500/40 bg-orange-500/15 text-orange-100 hover:bg-orange-500/25'
                )}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                    Saved in Dashboard
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                    Save Worker
                  </>
                )}
              </button>
            )}

            {!user && (
              <Link
                to="/login"
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Sign in as Customer to Save &amp; Review
              </Link>
            )}
          </div>
        </div>

        {saveError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/12 px-4 py-3 text-xs text-rose-200 sm:text-sm"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            <span>{saveError}</span>
          </div>
        )}

        {!canPersistActions && (
          <div className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100 sm:text-sm">
            <strong className="text-amber-200">Landing Showcase Sample Profile: </strong>
            This is a static demonstration profile from the landing showcase. Live registered
            workers in the{' '}
            <Link to="/workers" className="font-semibold underline hover:text-white">
              Worker Directory
            </Link>{' '}
            support real-time bookmarking and customer reviews.
          </div>
        )}

        {/* Hero Identity Card */}
        <div className="mt-6 rounded-3xl border border-white/15 bg-[#0B1429]/95 p-6 shadow-2xl sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4 sm:gap-5">
              <WorkerAvatar
                name={worker.name}
                initials={worker.initials}
                gradient={worker.avatarGradient}
                photoDataUrl={worker.photoDataUrl}
                size="lg"
              />

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {worker.name}
                  </h1>
                  <BadgeCheck className="h-5.5 w-5.5 text-emerald-400" aria-hidden="true" />
                </div>

                <p className="mt-1 text-base font-semibold text-orange-300">
                  {worker.tradeTitle}
                  {category ? (
                    <span className="ml-2 text-xs font-medium text-slate-400">
                      ({category.regionalLabel})
                    </span>
                  ) : null}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-300 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-orange-400" aria-hidden="true" />
                    {formattedLocation}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold',
                      AVAILABILITY_STYLES[worker.availability]
                    )}
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {worker.availability}
                  </span>
                </div>

                <p className="font-mono mt-3 text-xs text-slate-400">
                  Worker ID: <span className="font-bold text-white">{worker.kaamId}</span> ·{' '}
                  <span className="text-emerald-300">{worker.verifiedSkillBadge}</span>
                </p>
              </div>
            </div>

            {/* QR Badge */}
            <div className="flex shrink-0 flex-row items-center gap-4 rounded-2xl border border-white/10 bg-[#060B18] p-4 md:flex-col md:text-center">
              <QrIdentityBadge
                kaamId={worker.kaamId}
                profilePath={`/worker/${worker.id}`}
                size="md"
              />
              <div>
                <p className="font-mono text-xs font-bold text-white">{worker.kaamId}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">Scannable QR KAAM-ID</p>
                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-orange-200 hover:border-orange-500/40"
                >
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  {copiedLink ? 'Link Copied' : 'Share Profile Link'}
                </button>
              </div>
            </div>
          </div>

          {/* Stats Strip */}
          <div className="mt-7 grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-[#060B18] p-4">
              <p className="text-xs text-slate-400">Experience</p>
              <p className="font-display mt-1 text-lg font-bold text-white">
                {worker.experienceYears} Years
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#060B18] p-4">
              <p className="text-xs text-slate-400">Indicative Daily Rate</p>
              <p className="font-display mt-1 text-lg font-bold text-orange-300">
                ₹{worker.dailyRateInr} / day
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#060B18] p-4">
              <p className="text-xs text-slate-400">Profile Rating</p>
              <p className="font-display mt-1 inline-flex items-center gap-1.5 text-lg font-bold text-white">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                {worker.reviewCount > 0 ? (
                  <>
                    {worker.rating.toFixed(1)}
                    <span className="text-xs font-normal text-slate-400">
                      ({worker.reviewCount})
                    </span>
                  </>
                ) : (
                  <span className="text-sm font-semibold text-slate-300">No reviews yet</span>
                )}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#060B18] p-4">
              <p className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                Languages Spoken
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                {worker.languages.join(', ')}
              </p>
            </div>
          </div>

          {/* Trust & Verification System */}
          <div className="mt-6 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-200 sm:text-sm">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-400" aria-hidden="true" />
                <span>Trust Tier: {trustSummary.tier}</span>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-300">
                Trust Score: {trustSummary.score}/100
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {trustSummary.signals.map((sig) => (
                <span
                  key={sig.label}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium',
                    sig.met
                      ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/10 bg-white/5 text-slate-400'
                  )}
                >
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {sig.label}
                </span>
              ))}
            </div>
          </div>

          {/* Bio & Skills */}
          <div className="mt-7 grid gap-6 border-t border-white/10 pt-6 md:grid-cols-12">
            <div className="md:col-span-6">
              <h2 className="font-display text-sm font-bold tracking-wider text-slate-400 uppercase">
                About &amp; Work Approach
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{worker.bio}</p>
            </div>

            <div className="md:col-span-6">
              <h2 className="font-display text-sm font-bold tracking-wider text-slate-400 uppercase">
                Verified Trade Skills
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {worker.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-xl border border-orange-500/25 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-100"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Portfolio */}
          <div className="mt-8 border-t border-white/10 pt-6">
            <h2 className="font-display inline-flex items-center gap-2 text-lg font-bold text-white">
              <Briefcase className="h-5 w-5 text-orange-400" aria-hidden="true" />
              Work Portfolio
            </h2>

            <div className="mt-4">
              {worker.portfolioSamples.length === 0 ? (
                <StateFeedback
                  variant="empty"
                  title="No portfolio samples added yet"
                  description="This worker has not added completed project samples yet."
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {worker.portfolioSamples.map((sample, idx) => (
                    <BeforeAfterPortfolioCard
                      key={sample.id ?? `${sample.title}-${idx}`}
                      sample={sample}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Ratings & Reviews */}
          {canPersistActions && (
            <div className="mt-8 border-t border-white/10 pt-6">
              <h2 className="font-display inline-flex items-center gap-2 text-lg font-bold text-white">
                <MessageSquarePlus className="h-5 w-5 text-pink-400" aria-hidden="true" />
                Customer Ratings &amp; Reviews ({worker.reviewCount})
              </h2>

              {isCustomer && (
                <form
                  onSubmit={(e) => void handleReviewSubmit(e)}
                  noValidate
                  className="mt-4 rounded-2xl border border-white/10 bg-[#060B18] p-5"
                >
                  <p className="text-sm font-bold text-white">Rate &amp; Review {worker.name}</p>

                  {reviewBanner && (
                    <div
                      role="status"
                      className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3.5 py-2 text-xs text-emerald-200"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span>{reviewBanner}</span>
                    </div>
                  )}

                  {reviewSubmitError && (
                    <div
                      role="alert"
                      className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/12 px-3.5 py-2 text-xs text-rose-200"
                    >
                      <AlertCircle className="h-4 w-4 text-rose-400" />
                      <span>{reviewSubmitError}</span>
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-2" role="radiogroup" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((starValue) => (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => setRating(starValue)}
                        aria-label={`${starValue} star${starValue > 1 ? 's' : ''}`}
                        className="cursor-pointer rounded-lg p-1 transition hover:scale-110"
                      >
                        <Star
                          className={cn(
                            'h-6 w-6',
                            starValue <= activeRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-600'
                          )}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-semibold text-slate-300">
                      {activeRating} / 5
                    </span>
                  </div>

                  <FormField
                    id="worker-review-comment"
                    label="Your Feedback"
                    required
                    error={reviewErrors.comment}
                    className="mt-3"
                  >
                    <textarea
                      id="worker-review-comment"
                      rows={2}
                      value={activeComment}
                      onChange={(e) => {
                        setComment(e.target.value)
                        setReviewErrors((prev) => ({ ...prev, comment: undefined }))
                      }}
                      placeholder="Share punctuality, workmanship quality, and site professionalism..."
                      className={cn(INPUT_BASE_CLASS, reviewErrors.comment && INPUT_ERROR_CLASS)}
                    />
                  </FormField>

                  <div className="mt-3 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="gradient-bg-brand cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md shadow-orange-500/20 disabled:opacity-60"
                    >
                      {isSubmittingReview ? 'Saving Review...' : 'Submit Review'}
                    </button>
                  </div>
                </form>
              )}

              <div className="mt-4 space-y-3">
                {(worker.reviews ?? []).length === 0 ? (
                  <p className="rounded-2xl border border-white/10 bg-[#060B18] p-5 text-sm text-slate-400">
                    No customer reviews yet.
                  </p>
                ) : (
                  (worker.reviews ?? []).map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-white/10 bg-[#060B18] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-white">
                          {rev.customerName}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/12 px-2 py-0.5 text-xs font-semibold text-amber-300">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {rev.rating}.0
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-300">{rev.comment}</p>
                      <p className="mt-2 text-[11px] text-slate-500">
                        {new Date(rev.updatedAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
