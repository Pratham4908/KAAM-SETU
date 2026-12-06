import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Clock,
  Edit3,
  Globe,
  MapPin,
  Star,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { DemoModeBanner } from '../components/common/DemoModeBanner'
import { QrIdentityBadge } from '../components/common/QrIdentityBadge'
import { StateFeedback } from '../components/common/StateFeedback'
import { WorkerAvatar } from '../components/common/WorkerAvatar'
import { useAuth } from '../context/AuthContext'
import { WORKER_CATEGORIES } from '../data/sampleLandingData'
import type { WorkerAvailability } from '../types'
import { cn } from '../utils/cn'

const AVAILABILITY_STYLES: Record<WorkerAvailability, string> = {
  'Available This Week': 'border-emerald-500/30 bg-emerald-500/12 text-emerald-300',
  'Available Next Monday': 'border-amber-500/30 bg-amber-500/12 text-amber-300',
  'Booked Until Friday': 'border-slate-500/30 bg-slate-500/15 text-slate-300',
}

export function WorkerProfilePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user, getPublicWorkerById, toggleSavedWorker } = useAuth()

  const worker = useMemo(() => (id ? getPublicWorkerById(id) : null), [id, getPublicWorkerById])

  if (!worker) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <StateFeedback
          variant="empty"
          title="Worker profile not found"
          description="This worker profile ID does not exist in the sample showcase or current browser demo storage."
          actionLabel="Return to Landing Page"
          onAction={() => navigate('/')}
        />
      </section>
    )
  }

  const category = WORKER_CATEGORIES.find((c) => c.id === worker.categoryId)
  const isOwner = user?.role === 'worker' && user.id === worker.id
  const isCustomer = user?.role === 'customer'
  const isSaved =
    isCustomer && user.savedWorkerIds.includes(worker.id)

  const formattedLocation = [worker.locality, worker.city, worker.state]
    .filter(Boolean)
    .join(', ')

  return (
    <section className="bg-setu-grid min-h-[82vh] py-10 sm:py-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/#featured-workers"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0B1429]/90 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-orange-500/40 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Featured Workers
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

            {isCustomer && (
              <button
                type="button"
                onClick={() => void toggleSavedWorker(worker.id)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition',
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
                Sign in as Customer to Save
              </Link>
            )}
          </div>
        </div>

        <DemoModeBanner
          className="mt-5"
          title={worker.isDemoRegistered ? 'Demo Registered Worker Profile' : 'Sample Worker Profile'}
          description="Public profile views, QR identity cards, and availability reflect local demo data. Live verification and direct hire messaging will connect via Supabase in upcoming milestones."
        />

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
              <QrIdentityBadge kaamId={worker.kaamId} size="md" />
              <div>
                <p className="font-mono text-xs font-bold text-white">{worker.kaamId}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">QR Identity Badge</p>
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
                  <span className="text-sm font-semibold text-slate-300">New Demo Profile</span>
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
                  description="This demo worker has not uploaded completed project samples yet."
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {worker.portfolioSamples.map((sample, idx) => (
                    <div
                      key={`${sample.title}-${idx}`}
                      className="rounded-2xl border border-white/10 bg-[#060B18] p-5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-white">
                          {sample.title}
                        </h3>
                        <span className="shrink-0 rounded-md bg-orange-500/15 px-2.5 py-0.5 text-xs font-semibold text-orange-300">
                          {sample.duration}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{sample.location}</p>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                        {sample.summary}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
