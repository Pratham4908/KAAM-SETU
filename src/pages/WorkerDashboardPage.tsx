import {
  Award,
  BadgeCheck,
  Briefcase,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  FolderPlus,
  Globe,
  IndianRupee,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plus,
  Save,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ActivityTimeline, type ActivityEventItem } from '../components/common/ActivityTimeline'
import { FormField, INPUT_BASE_CLASS, INPUT_ERROR_CLASS } from '../components/common/FormField'
import { QrIdentityBadge } from '../components/common/QrIdentityBadge'
import { StateFeedback } from '../components/common/StateFeedback'
import { WorkerAvatar } from '../components/common/WorkerAvatar'
import { BeforeAfterPortfolioCard } from '../components/workers/BeforeAfterPortfolioCard'
import { SkillAssessmentModal } from '../components/workers/SkillAssessmentModal'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { INDIAN_LANGUAGES, WORKER_CATEGORIES } from '../data/sampleLandingData'
import { useAsyncData } from '../hooks/useAsyncData'
import { enhancePortfolioProjectWithAi } from '../services/geminiService'
import { supabaseService } from '../services/supabaseService'
import type {
  DemoWorkerAccount,
  JobApplicationRecord,
  JobApplicationStatus,
  PortfolioHighlight,
  TradeCategoryId,
  WorkerAvailability,
  WorkerProfileUpdateInput,
} from '../types'
import { cn } from '../utils/cn'
import { processProfilePhotoFile } from '../utils/imageHelper'
import {
  validatePortfolioItem,
  validateWorkerProfileUpdate,
  type FieldErrors,
} from '../utils/validation'

const AVAILABILITY_OPTIONS: WorkerAvailability[] = [
  'Available This Week',
  'Available Next Monday',
  'Booked Until Friday',
]

const APPLICATION_STATUS_STYLES: Record<JobApplicationStatus, string> = {
  pending: 'border-slate-500/35 bg-slate-500/15 text-slate-200',
  shortlisted: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
  accepted: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
  rejected: 'border-rose-500/40 bg-rose-500/15 text-rose-200',
  withdrawn: 'border-slate-600/40 bg-slate-700/20 text-slate-400',
}

function calculateWorkerCompletion(worker: DemoWorkerAccount) {
  const checks = [
    { label: 'Full Name & Contact', done: Boolean(worker.fullName && worker.mobile && worker.email) },
    { label: 'Profession & Skills', done: Boolean(worker.tradeTitle && worker.skills.length > 0) },
    { label: 'City & Locality', done: Boolean(worker.city && worker.locality) },
    { label: 'Spoken Languages', done: worker.languages.length > 0 },
    { label: 'Professional Bio', done: worker.bio.trim().length >= 15 },
    { label: 'Work Portfolio Sample', done: worker.portfolioSamples.length > 0 },
    { label: 'Profile Photograph', done: Boolean(worker.photoDataUrl) },
  ]

  const completed = checks.filter((c) => c.done).length
  const percentage = Math.round((completed / checks.length) * 100)
  const pendingItems = checks.filter((c) => !c.done).map((c) => c.label)

  return { percentage, pendingItems }
}

export function WorkerDashboardPage() {
  const {
    user,
    logout,
    updateWorkerProfile,
    updateWorkerAvailability,
    addWorkerPortfolioItem,
    removeWorkerPortfolioItem,
  } = useAuth()
  const { locale } = useLanguage()
  const navigate = useNavigate()

  const worker = user as DemoWorkerAccount

  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [statusBanner, setStatusBanner] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false)
  const [isAddingPortfolio, setIsAddingPortfolio] = useState(false)
  const [deletingSampleId, setDeletingSampleId] = useState<string | number | null>(null)
  const [withdrawingAppId, setWithdrawingAppId] = useState<string | null>(null)

  // Edit Profile form state
  const [fullName, setFullName] = useState(worker.fullName)
  const [categoryId, setCategoryId] = useState<Exclude<TradeCategoryId, 'all'>>(worker.categoryId)
  const [tradeTitle, setTradeTitle] = useState(worker.tradeTitle)
  const [experienceYears, setExperienceYears] = useState(String(worker.experienceYears))
  const [dailyRateInr, setDailyRateInr] = useState(String(worker.dailyRateInr))
  const [city, setCity] = useState(worker.city)
  const [locality, setLocality] = useState(worker.locality)
  const [bio, setBio] = useState(worker.bio)
  const [skills, setSkills] = useState<string[]>(worker.skills)
  const [skillDraft, setSkillDraft] = useState('')
  const [languages, setLanguages] = useState<string[]>(worker.languages)
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(worker.photoDataUrl)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [removePhoto, setRemovePhoto] = useState(false)
  const [profileErrors, setProfileErrors] = useState<
    FieldErrors<keyof WorkerProfileUpdateInput>
  >({})

  // Portfolio add form state
  const [showPortfolioForm, setShowPortfolioForm] = useState(false)
  const [portfolioTitle, setPortfolioTitle] = useState('')
  const [portfolioCategory, setPortfolioCategory] = useState('Completed Site Project')
  const [portfolioLocation, setPortfolioLocation] = useState(`${worker.locality}, ${worker.city}`)
  const [portfolioDuration, setPortfolioDuration] = useState('')
  const [portfolioSummary, setPortfolioSummary] = useState('')
  const [portfolioVideoUrl, setPortfolioVideoUrl] = useState('')
  const [beforePhotoFile, setBeforePhotoFile] = useState<File | null>(null)
  const [beforePreviewUrl, setBeforePreviewUrl] = useState<string | null>(null)
  const [afterPhotoFile, setAfterPhotoFile] = useState<File | null>(null)
  const [afterPreviewUrl, setAfterPreviewUrl] = useState<string | null>(null)
  const [portfolioAiNotes, setPortfolioAiNotes] = useState('')
  const [portfolioAiTip, setPortfolioAiTip] = useState<string | null>(null)
  const [isPolishingPortfolio, setIsPolishingPortfolio] = useState(false)
  const [portfolioErrors, setPortfolioErrors] = useState<
    FieldErrors<keyof PortfolioHighlight>
  >({})

  const [showSkillCheck, setShowSkillCheck] = useState(false)
  const [skillCheckPassed, setSkillCheckPassed] = useState(false)
  const [copiedKaamLink, setCopiedKaamLink] = useState(false)

  // Job applications state
  const {
    data: applications,
    status: appsState,
    error: appsError,
    refetch: loadApplications,
  } = useAsyncData<JobApplicationRecord[]>(
    () => supabaseService.fetchWorkerApplications(worker.id),
    [],
    [worker.id]
  )

  const completion = useMemo(() => calculateWorkerCompletion(worker), [worker])
  const activityEvents = useMemo<ActivityEventItem[]>(() => {
    const events: ActivityEventItem[] = applications.map((app) => ({
      id: `app-${app.id}`,
      title:
        app.status === 'accepted'
          ? `Accepted for "${app.job?.title ?? 'Job'}" — Contact Unlocked`
          : `Application ${app.status}: ${app.job?.title ?? 'Job'}`,
      detail:
        app.customerNote?.trim() ||
        `Proposed ₹${app.proposedRateInr.toLocaleString('en-IN')} · ${app.job?.city ?? 'Local site'}`,
      timestamp: app.updatedAt,
      tone: app.status === 'accepted' ? 'success' : app.status === 'shortlisted' ? 'highlight' : 'info',
    }))
    for (const sample of worker.portfolioSamples) {
      if (sample.createdAt) {
        events.push({
          id: `pf-${sample.id ?? sample.title}`,
          title: `Portfolio Added: ${sample.title}`,
          detail: `${sample.location} · ${sample.duration}`,
          timestamp: sample.createdAt,
          tone: 'highlight',
        })
      }
    }
    return events.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  }, [applications, worker.portfolioSamples])
  const initials = useMemo(() => {
    const parts = worker.fullName.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return 'KS'
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }, [worker.fullName])

  const openEditProfile = () => {
    setFullName(worker.fullName)
    setCategoryId(worker.categoryId)
    setTradeTitle(worker.tradeTitle)
    setExperienceYears(String(worker.experienceYears))
    setDailyRateInr(String(worker.dailyRateInr))
    setCity(worker.city)
    setLocality(worker.locality)
    setBio(worker.bio)
    setSkills(worker.skills)
    setLanguages(worker.languages)
    setPhotoDataUrl(worker.photoDataUrl)
    setPhotoFile(null)
    setRemovePhoto(false)
    setProfileErrors({})
    setActionError(null)
    setIsEditingProfile(true)
  }

  const handleAvailabilityChange = async (nextAvailability: WorkerAvailability) => {
    setActionError(null)
    setStatusBanner(null)
    setIsUpdatingAvailability(true)
    try {
      await updateWorkerAvailability(nextAvailability)
      setStatusBanner(`Availability updated to "${nextAvailability}".`)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update availability.')
    } finally {
      setIsUpdatingAvailability(false)
    }
  }

  const handleAddSkill = () => {
    const clean = skillDraft.trim()
    if (!clean) return
    if (!skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkills((prev) => [...prev, clean])
    }
    setSkillDraft('')
    setProfileErrors((prev) => ({ ...prev, skills: undefined }))
  }

  const handleToggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((item) => item !== lang) : [...prev, lang]
    )
    setProfileErrors((prev) => ({ ...prev, languages: undefined }))
  }

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setActionError(null)
    try {
      const processed = await processProfilePhotoFile(file)
      setPhotoDataUrl(processed.dataUrl)
      setPhotoFile(processed.file)
      setRemovePhoto(false)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to upload photo.')
    } finally {
      event.target.value = ''
    }
  }

  const handleProfileSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setActionError(null)
    setStatusBanner(null)

    const mergedSkills = skillDraft.trim()
      ? Array.from(new Set([...skills, skillDraft.trim()]))
      : skills

    const payload: WorkerProfileUpdateInput = {
      fullName,
      categoryId,
      tradeTitle,
      skills: mergedSkills,
      experienceYears: experienceYears.trim() === '' ? Number.NaN : Number(experienceYears),
      dailyRateInr: dailyRateInr.trim() === '' ? Number.NaN : Number(dailyRateInr),
      city,
      locality,
      languages,
      bio,
      photoDataUrl,
      photoFile,
      removePhoto,
    }

    const validationErrors = validateWorkerProfileUpdate(payload)
    setProfileErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      return
    }

    setIsSavingProfile(true)
    try {
      await updateWorkerProfile(payload)
      setSkillDraft('')
      setPhotoFile(null)
      setRemovePhoto(false)
      setIsEditingProfile(false)
      setStatusBanner('Your worker profile has been saved to Supabase.')
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save profile.')
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handlePortfolioPhotoSelect = async (
    event: ChangeEvent<HTMLInputElement>,
    kind: 'before' | 'after'
  ) => {
    const file = event.target.files?.[0]
    if (!file) return
    setActionError(null)
    try {
      const processed = await processProfilePhotoFile(file)
      if (kind === 'before') {
        setBeforePhotoFile(processed.file)
        setBeforePreviewUrl(processed.dataUrl)
      } else {
        setAfterPhotoFile(processed.file)
        setAfterPreviewUrl(processed.dataUrl)
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to process portfolio photo.')
    } finally {
      event.target.value = ''
    }
  }

  const handlePolishPortfolioWithAi = async () => {
    const sourceNotes = portfolioAiNotes.trim() || portfolioSummary.trim() || portfolioTitle.trim()
    if (sourceNotes.length < 8) {
      setActionError('Enter rough project notes (at least 8 characters) to enhance with AI.')
      return
    }
    setActionError(null)
    setIsPolishingPortfolio(true)
    try {
      const enhanced = await enhancePortfolioProjectWithAi(sourceNotes, locale)
      setPortfolioTitle(enhanced.title)
      setPortfolioCategory(enhanced.workCategory)
      if (!portfolioDuration.trim()) setPortfolioDuration(enhanced.duration)
      setPortfolioSummary(enhanced.summary)
      setPortfolioErrors({})
      setPortfolioAiTip(
        `${enhanced.source === 'gemini-2.5-flash' ? 'Polished by Gemini 2.5 Flash' : 'Structured by Smart Portfolio Assistant'}: ${enhanced.verificationTip}`
      )
    } finally {
      setIsPolishingPortfolio(false)
    }
  }

  const handleCopyProfileLink = async () => {
    const url = `${window.location.origin}/worker/${worker.id}`
    try {
      await navigator.clipboard?.writeText(url)
      setCopiedKaamLink(true)
      setTimeout(() => setCopiedKaamLink(false), 2500)
    } catch {
      setCopiedKaamLink(false)
    }
  }

  const handleAddPortfolio = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setActionError(null)
    setStatusBanner(null)

    const baseItem: PortfolioHighlight = {
      title: portfolioTitle,
      location: portfolioLocation,
      duration: portfolioDuration,
      summary: portfolioSummary,
      workCategory: portfolioCategory.trim() || undefined,
      videoUrl: portfolioVideoUrl.trim() || undefined,
    }

    const validationErrors = validatePortfolioItem(baseItem)
    setPortfolioErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      return
    }

    setIsAddingPortfolio(true)
    try {
      const [beforePhotoUrl, afterPhotoUrl] = await Promise.all([
        beforePhotoFile
          ? supabaseService.uploadPortfolioImage(worker.id, beforePhotoFile, 'before')
          : Promise.resolve(undefined),
        afterPhotoFile
          ? supabaseService.uploadPortfolioImage(worker.id, afterPhotoFile, 'after')
          : Promise.resolve(undefined),
      ])

      await addWorkerPortfolioItem({
        ...baseItem,
        beforePhotoUrl,
        afterPhotoUrl,
      })

      setPortfolioTitle('')
      setPortfolioCategory('Completed Site Project')
      setPortfolioLocation(`${worker.locality}, ${worker.city}`)
      setPortfolioDuration('')
      setPortfolioSummary('')
      setPortfolioVideoUrl('')
      setBeforePhotoFile(null)
      setBeforePreviewUrl(null)
      setAfterPhotoFile(null)
      setAfterPreviewUrl(null)
      setPortfolioAiNotes('')
      setPortfolioAiTip(null)
      setShowPortfolioForm(false)
      setStatusBanner('Work portfolio sample added to your KAAM-ID profile.')
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to add portfolio sample.')
    } finally {
      setIsAddingPortfolio(false)
    }
  }

  const handleRemovePortfolioItem = async (itemIdOrIndex: string | number) => {
    setActionError(null)
    setStatusBanner(null)
    setDeletingSampleId(itemIdOrIndex)
    try {
      await removeWorkerPortfolioItem(itemIdOrIndex)
      setStatusBanner('Work portfolio sample removed.')
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to remove portfolio sample.')
    } finally {
      setDeletingSampleId(null)
    }
  }

  const handleWithdraw = async (applicationId: string) => {
    setActionError(null)
    setStatusBanner(null)
    setWithdrawingAppId(applicationId)
    try {
      await supabaseService.withdrawApplication(worker.id, applicationId)
      setStatusBanner('Application withdrawn.')
      await loadApplications()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to withdraw application.')
    } finally {
      setWithdrawingAppId(null)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <section className="bg-setu-grid min-h-[85vh] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/15 bg-[#0B1429]/95 p-6 shadow-xl sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <WorkerAvatar
              name={worker.fullName}
              initials={initials}
              photoDataUrl={worker.photoDataUrl}
              size="md"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-orange-500/35 bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-orange-200 uppercase">
                  Worker Dashboard
                </span>
                <span className="font-mono rounded-lg border border-white/10 bg-[#060B18] px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                  {worker.kaamId}
                </span>
              </div>
              <h1 className="font-display mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
                Namaste, {worker.fullName}
              </h1>
              <p className="mt-0.5 text-sm text-slate-300">
                {worker.tradeTitle} · {worker.locality}, {worker.city}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/jobs"
              className="gradient-bg-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 sm:text-sm"
            >
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              Find Jobs
            </Link>
            <Link
              to={`/worker/${worker.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-500/35 bg-orange-500/15 px-4 py-2.5 text-xs font-semibold text-orange-100 transition hover:bg-orange-500/25 sm:text-sm"
            >
              Public Profile
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-rose-500/40 hover:bg-rose-500/12 hover:text-rose-200 sm:text-sm"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>

        {statusBanner && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-3 text-sm text-emerald-200"
          >
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>{statusBanner}</span>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-500/40 bg-rose-500/12 px-4 py-3 text-sm text-rose-200"
          >
            {actionError}
          </div>
        )}

        {/* Top Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Profile Completion Card */}
            <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">Profile Completion</h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Complete profiles build higher trust with homeowners &amp; contractors.
                  </p>
                </div>
                <span className="font-display gradient-text-brand text-2xl font-extrabold">
                  {completion.percentage}%
                </span>
              </div>

              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#060B18]">
                <div
                  className="gradient-bg-brand h-full rounded-full transition-all duration-300"
                  style={{ width: `${completion.percentage}%` }}
                />
              </div>

              {completion.pendingItems.length > 0 ? (
                <p className="mt-3 text-xs text-slate-300">
                  <span className="font-semibold text-orange-300">Next to boost score: </span>
                  {completion.pendingItems.join(' • ')}
                </p>
              ) : (
                <p className="mt-3 text-xs font-semibold text-emerald-300">
                  Your KAAM-SETU worker profile is 100% complete!
                </p>
              )}
            </div>

            {/* Availability Status Toggle */}
            <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
              <div className="flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-orange-400" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">Availability Status</h2>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Toggle your current work availability shown on your public worker profile.
              </p>

              <div
                className="mt-4 grid gap-2.5 sm:grid-cols-3"
                role="radiogroup"
                aria-label="Availability status"
              >
                {AVAILABILITY_OPTIONS.map((option) => {
                  const active = worker.availability === option
                  return (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      disabled={isUpdatingAvailability}
                      onClick={() => void handleAvailabilityChange(option)}
                      className={cn(
                        'cursor-pointer rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm',
                        active
                          ? 'border-orange-500/60 bg-orange-500/20 text-white shadow-md shadow-orange-500/15'
                          : 'border-white/10 bg-[#060B18] text-slate-300 hover:border-white/25 hover:text-white'
                      )}
                    >
                      {option}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Profession, Skills, Experience & Edit Profile */}
            <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-white">
                  Profession, Skills &amp; Profile Details
                </h2>
                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={openEditProfile}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-orange-500/35 bg-orange-500/15 px-3.5 py-2 text-xs font-semibold text-orange-200 transition hover:bg-orange-500/25"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit Profile
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form
                  onSubmit={(e) => void handleProfileSave(e)}
                  noValidate
                  className="mt-5 space-y-4"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      id="edit-worker-name"
                      label="Full Name"
                      required
                      error={profileErrors.fullName}
                    >
                      <input
                        id="edit-worker-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value)
                          setProfileErrors((prev) => ({ ...prev, fullName: undefined }))
                        }}
                        className={cn(INPUT_BASE_CLASS, profileErrors.fullName && INPUT_ERROR_CLASS)}
                      />
                    </FormField>

                    <FormField
                      id="edit-worker-category"
                      label="Trade Category"
                      required
                      error={profileErrors.categoryId}
                    >
                      <select
                        id="edit-worker-category"
                        value={categoryId}
                        onChange={(e) =>
                          setCategoryId(e.target.value as Exclude<TradeCategoryId, 'all'>)
                        }
                        className={INPUT_BASE_CLASS}
                      >
                        {WORKER_CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </FormField>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <FormField
                      id="edit-worker-title"
                      label="Specialization Title"
                      required
                      error={profileErrors.tradeTitle}
                    >
                      <input
                        id="edit-worker-title"
                        type="text"
                        value={tradeTitle}
                        onChange={(e) => {
                          setTradeTitle(e.target.value)
                          setProfileErrors((prev) => ({ ...prev, tradeTitle: undefined }))
                        }}
                        className={cn(
                          INPUT_BASE_CLASS,
                          profileErrors.tradeTitle && INPUT_ERROR_CLASS
                        )}
                      />
                    </FormField>

                    <FormField
                      id="edit-worker-exp"
                      label="Experience (Years)"
                      required
                      error={profileErrors.experienceYears}
                    >
                      <input
                        id="edit-worker-exp"
                        type="number"
                        min={0}
                        max={60}
                        value={experienceYears}
                        onChange={(e) => {
                          setExperienceYears(e.target.value)
                          setProfileErrors((prev) => ({ ...prev, experienceYears: undefined }))
                        }}
                        className={cn(
                          INPUT_BASE_CLASS,
                          profileErrors.experienceYears && INPUT_ERROR_CLASS
                        )}
                      />
                    </FormField>

                    <FormField
                      id="edit-worker-rate"
                      label="Daily Rate (₹)"
                      required
                      error={profileErrors.dailyRateInr}
                    >
                      <input
                        id="edit-worker-rate"
                        type="number"
                        min={200}
                        max={25000}
                        value={dailyRateInr}
                        onChange={(e) => {
                          setDailyRateInr(e.target.value)
                          setProfileErrors((prev) => ({ ...prev, dailyRateInr: undefined }))
                        }}
                        className={cn(
                          INPUT_BASE_CLASS,
                          profileErrors.dailyRateInr && INPUT_ERROR_CLASS
                        )}
                      />
                    </FormField>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      id="edit-worker-city"
                      label="City"
                      required
                      error={profileErrors.city}
                    >
                      <input
                        id="edit-worker-city"
                        type="text"
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value)
                          setProfileErrors((prev) => ({ ...prev, city: undefined }))
                        }}
                        className={cn(INPUT_BASE_CLASS, profileErrors.city && INPUT_ERROR_CLASS)}
                      />
                    </FormField>

                    <FormField
                      id="edit-worker-locality"
                      label="Locality"
                      required
                      error={profileErrors.locality}
                    >
                      <input
                        id="edit-worker-locality"
                        type="text"
                        value={locality}
                        onChange={(e) => {
                          setLocality(e.target.value)
                          setProfileErrors((prev) => ({ ...prev, locality: undefined }))
                        }}
                        className={cn(
                          INPUT_BASE_CLASS,
                          profileErrors.locality && INPUT_ERROR_CLASS
                        )}
                      />
                    </FormField>
                  </div>

                  <FormField
                    id="edit-worker-bio"
                    label="About Your Work (Bio)"
                    hint="Short summary shown on your public KAAM-ID profile"
                  >
                    <textarea
                      id="edit-worker-bio"
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Describe your specialty, tools, and types of projects completed..."
                      className={INPUT_BASE_CLASS}
                    />
                  </FormField>

                  <FormField
                    id="edit-worker-skill-input"
                    label="Skills"
                    required
                    error={profileErrors.skills}
                  >
                    <div className="flex gap-2">
                      <input
                        id="edit-worker-skill-input"
                        type="text"
                        value={skillDraft}
                        onChange={(e) => setSkillDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            handleAddSkill()
                          }
                        }}
                        placeholder="Add another skill"
                        className={INPUT_BASE_CLASS}
                      />
                      <button
                        type="button"
                        onClick={handleAddSkill}
                        className="cursor-pointer rounded-xl border border-orange-500/35 bg-orange-500/15 px-3.5 py-2 text-xs font-semibold text-orange-200"
                      >
                        Add
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 rounded-lg border border-orange-500/30 bg-orange-500/15 px-2.5 py-1 text-xs font-medium text-orange-100"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() =>
                              setSkills((prev) => prev.filter((item) => item !== skill))
                            }
                            aria-label={`Remove ${skill}`}
                            className="cursor-pointer hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </FormField>

                  <FormField
                    id="edit-worker-languages"
                    label="Languages Spoken"
                    required
                    error={profileErrors.languages}
                  >
                    <div id="edit-worker-languages" className="flex flex-wrap gap-2">
                      {INDIAN_LANGUAGES.map((lang) => {
                        const active = languages.includes(lang)
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => handleToggleLanguage(lang)}
                            className={cn(
                              'cursor-pointer rounded-xl border px-3 py-1 text-xs font-medium transition',
                              active
                                ? 'border-orange-500/60 bg-orange-500/20 text-orange-100'
                                : 'border-white/10 bg-[#060B18] text-slate-300'
                            )}
                          >
                            {lang}
                          </button>
                        )
                      })}
                    </div>
                  </FormField>

                  <FormField id="edit-worker-photo" label="Profile Photograph (Optional)">
                    <div className="flex flex-wrap items-center gap-3">
                      {photoDataUrl && (
                        <img
                          src={photoDataUrl}
                          alt="Current profile preview"
                          className="h-12 w-12 rounded-xl border border-white/15 object-cover"
                        />
                      )}
                      <label
                        htmlFor="edit-worker-photo"
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                      >
                        <Camera className="h-4 w-4" aria-hidden="true" />
                        {photoDataUrl ? 'Replace Photo' : 'Upload Photo'}
                      </label>
                      <input
                        id="edit-worker-photo"
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handlePhotoUpload(e)}
                        className="sr-only"
                      />
                      {photoDataUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setPhotoDataUrl(undefined)
                            setPhotoFile(null)
                            setRemovePhoto(true)
                          }}
                          className="cursor-pointer text-xs font-semibold text-rose-300 hover:text-rose-200"
                        >
                          Remove Photo
                        </button>
                      )}
                    </div>
                  </FormField>

                  <div className="flex flex-wrap justify-end gap-3 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 sm:text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="gradient-bg-brand inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white shadow-lg shadow-orange-500/20 sm:text-sm"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      {isSavingProfile ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-5 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-[#060B18] p-3.5">
                      <p className="text-xs text-slate-400">Experience</p>
                      <p className="mt-1 text-base font-bold text-white">
                        {worker.experienceYears} Years
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#060B18] p-3.5">
                      <p className="text-xs text-slate-400">Location</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-white">
                        <MapPin className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                        {worker.locality}, {worker.city}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#060B18] p-3.5">
                      <p className="text-xs text-slate-400">Indicative Rate</p>
                      <p className="mt-1 text-base font-bold text-orange-300">
                        ₹{worker.dailyRateInr} / day
                      </p>
                    </div>
                  </div>

                  {worker.bio ? (
                    <p className="text-sm leading-relaxed text-slate-300">{worker.bio}</p>
                  ) : (
                    <p className="text-xs italic text-slate-400">
                      Add a short bio via Edit Profile to introduce your craft to customers.
                    </p>
                  )}

                  <div>
                    <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      Skills
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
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

                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                      <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      Languages Spoken
                    </p>
                    <p className="mt-1 text-sm text-slate-200">{worker.languages.join(', ')}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Digital KAAM-ID + Discover Jobs */}
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white">Your Digital KAAM-ID</h2>
                <BadgeCheck className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Shareable identity badge for site verification.
              </p>

              <div className="mt-5 flex flex-col items-center rounded-2xl border border-white/10 bg-[#060B18] p-5 text-center">
                <QrIdentityBadge
                  kaamId={worker.kaamId}
                  profilePath={`/worker/${worker.id}`}
                  size="md"
                />
                <p className="font-mono mt-3 text-sm font-bold text-white">{worker.kaamId}</p>
                <p className="mt-0.5 text-xs text-orange-300">{worker.tradeTitle}</p>
                <div className="mt-4 grid w-full grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyProfileLink()}
                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-orange-500/40"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    {copiedKaamLink ? 'Copied!' : 'Share QR URL'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSkillCheck(true)}
                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
                  >
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    {skillCheckPassed ? 'Verified ✓' : 'Skill Check'}
                  </button>
                </div>
                <Link
                  to={`/worker/${worker.id}`}
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-orange-500/35 bg-orange-500/15 px-4 py-2 text-xs font-semibold text-orange-200 transition hover:bg-orange-500/25"
                >
                  Open Public Worker Profile
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <ActivityTimeline title="Notifications & Activity" events={activityEvents} />

            <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
              <h2 className="font-display inline-flex items-center gap-2 text-lg font-bold text-white">
                <Briefcase className="h-4.5 w-4.5 text-orange-400" aria-hidden="true" />
                Explore Open Jobs
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Browse live residential and contractor jobs posted on KAAM-SETU and apply with your
                rate.
              </p>
              <Link
                to="/jobs"
                className="gradient-bg-brand mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20"
              >
                Open Job Marketplace
              </Link>
            </div>
          </div>
        </div>

        {/* My Job Applications Section */}
        <div className="mt-6 rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                My Job Applications ({applications.length})
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Track customer responses. Customer contact details unlock automatically once an
                application is accepted.
              </p>
            </div>
            <Link
              to="/jobs"
              className="rounded-xl border border-orange-500/35 bg-orange-500/15 px-4 py-2 text-xs font-semibold text-orange-200 hover:bg-orange-500/25"
            >
              Discover More Jobs
            </Link>
          </div>

          <div className="mt-5">
            {appsState === 'loading' ? (
              <StateFeedback
                variant="loading"
                title="Loading your job applications"
                description="Fetching application statuses..."
                skeletonCount={2}
              />
            ) : appsState === 'error' ? (
              <StateFeedback
                variant="error"
                title="Unable to load applications"
                description={appsError ?? 'Something went wrong.'}
                actionLabel="Retry"
                onAction={() => void loadApplications()}
              />
            ) : applications.length === 0 ? (
              <StateFeedback
                variant="empty"
                title="No job applications submitted yet"
                description="Visit the Job Marketplace to discover open requirements and submit your first application."
                actionLabel="Browse Open Jobs"
                onAction={() => navigate('/jobs')}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {applications.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#060B18] p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-bold text-white">
                            {app.job?.title ?? 'Job Requirement'}
                          </h3>
                          {app.job && (
                            <p className="mt-0.5 text-xs text-slate-400">
                              {app.job.customerName} · {app.job.locality}, {app.job.city}
                            </p>
                          )}
                        </div>
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase',
                            APPLICATION_STATUS_STYLES[app.status]
                          )}
                        >
                          {app.status}
                        </span>
                      </div>

                      <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-orange-300">
                        <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                        Proposed Rate: ₹{app.proposedRateInr.toLocaleString('en-IN')}
                      </p>

                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        <span className="font-semibold text-slate-200">Your note: </span>
                        {app.coverNote}
                      </p>

                      {app.customerNote && (
                        <div className="mt-3 rounded-xl border border-white/10 bg-[#0B1429] p-3 text-xs text-slate-200">
                          <span className="font-semibold text-orange-300">Customer Note: </span>
                          {app.customerNote}
                        </div>
                      )}

                      {app.status === 'accepted' && (
                        app.unlockedContact ? (
                          <div className="mt-3 rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-3 text-xs text-emerald-100">
                            <p className="font-bold text-emerald-300">
                              Accepted — Customer Contact Unlocked
                            </p>
                            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                              <span className="inline-flex items-center gap-1">
                                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                                +91 {app.unlockedContact.mobile}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                {app.unlockedContact.email}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-3 rounded-xl border border-amber-500/35 bg-amber-500/12 p-3 text-xs text-amber-100">
                            Accepted — contact details unavailable right now. Refresh to retry.
                          </div>
                        )
                      )}
                    </div>

                    {(app.status === 'pending' || app.status === 'shortlisted') && (
                      <div className="mt-4 flex justify-end border-t border-white/10 pt-3">
                        <button
                          type="button"
                          disabled={withdrawingAppId === app.id}
                          onClick={() => void handleWithdraw(app.id)}
                          className="cursor-pointer text-xs font-semibold text-slate-400 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {withdrawingAppId === app.id ? 'Withdrawing...' : 'Withdraw Application'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Work Portfolio Section */}
        <div className="mt-6 rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-white">Work Portfolio</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Showcase completed sites and jobs so clients trust your workmanship.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPortfolioForm((prev) => !prev)}
              className="gradient-bg-brand inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-lg shadow-orange-500/20 sm:text-sm"
            >
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              {showPortfolioForm ? 'Hide Form' : 'Add Work Sample'}
            </button>
          </div>

          {showPortfolioForm && (
            <form
              onSubmit={(e) => void handleAddPortfolio(e)}
              noValidate
              className="mt-5 rounded-2xl border border-white/10 bg-[#060B18] p-5"
            >
              <div className="mb-4 rounded-xl border border-orange-500/25 bg-orange-500/8 p-3.5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <label htmlFor="pf-ai-notes" className="sr-only">
                    Rough project notes for AI portfolio builder
                  </label>
                  <input
                    id="pf-ai-notes"
                    type="text"
                    value={portfolioAiNotes}
                    onChange={(e) => setPortfolioAiNotes(e.target.value)}
                    placeholder="Optional rough notes (e.g. Did 2BHK MCB upgrade + inverter wiring in 3 days)..."
                    className={INPUT_BASE_CLASS}
                  />
                  <button
                    type="button"
                    disabled={isPolishingPortfolio}
                    onClick={() => void handlePolishPortfolioWithAi()}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-orange-500/40 bg-orange-500/15 px-3.5 py-2.5 text-xs font-bold text-orange-100 hover:bg-orange-500/25 disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {isPolishingPortfolio ? 'Polishing...' : 'Polish with Gemini AI'}
                  </button>
                </div>
                {portfolioAiTip && (
                  <p role="status" className="mt-2 text-xs text-emerald-300">
                    {portfolioAiTip}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <FormField
                  id="pf-title"
                  label="Project Title"
                  required
                  error={portfolioErrors.title}
                >
                  <input
                    id="pf-title"
                    type="text"
                    value={portfolioTitle}
                    onChange={(e) => {
                      setPortfolioTitle(e.target.value)
                      setPortfolioErrors((prev) => ({ ...prev, title: undefined }))
                    }}
                    placeholder="e.g. 3BHK Concealed Wiring"
                    className={cn(INPUT_BASE_CLASS, portfolioErrors.title && INPUT_ERROR_CLASS)}
                  />
                </FormField>

                <FormField id="pf-category" label="Work Category">
                  <input
                    id="pf-category"
                    type="text"
                    value={portfolioCategory}
                    onChange={(e) => setPortfolioCategory(e.target.value)}
                    placeholder="e.g. Residential Wiring"
                    className={INPUT_BASE_CLASS}
                  />
                </FormField>

                <FormField
                  id="pf-location"
                  label="Site Location"
                  required
                  error={portfolioErrors.location}
                >
                  <input
                    id="pf-location"
                    type="text"
                    value={portfolioLocation}
                    onChange={(e) => {
                      setPortfolioLocation(e.target.value)
                      setPortfolioErrors((prev) => ({ ...prev, location: undefined }))
                    }}
                    placeholder="e.g. Kothrud, Pune"
                    className={cn(INPUT_BASE_CLASS, portfolioErrors.location && INPUT_ERROR_CLASS)}
                  />
                </FormField>

                <FormField
                  id="pf-duration"
                  label="Duration"
                  required
                  error={portfolioErrors.duration}
                >
                  <input
                    id="pf-duration"
                    type="text"
                    value={portfolioDuration}
                    onChange={(e) => {
                      setPortfolioDuration(e.target.value)
                      setPortfolioErrors((prev) => ({ ...prev, duration: undefined }))
                    }}
                    placeholder="e.g. 7 Days"
                    className={cn(INPUT_BASE_CLASS, portfolioErrors.duration && INPUT_ERROR_CLASS)}
                  />
                </FormField>
              </div>

              <FormField
                id="pf-summary"
                label="Work Summary"
                required
                error={portfolioErrors.summary}
                className="mt-4"
              >
                <textarea
                  id="pf-summary"
                  rows={2}
                  value={portfolioSummary}
                  onChange={(e) => {
                    setPortfolioSummary(e.target.value)
                    setPortfolioErrors((prev) => ({ ...prev, summary: undefined }))
                  }}
                  placeholder="Describe the scope, materials used, and outcome..."
                  className={cn(INPUT_BASE_CLASS, portfolioErrors.summary && INPUT_ERROR_CLASS)}
                />
              </FormField>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <span className="block text-xs font-semibold text-slate-300">
                    Before Work Photo (Optional)
                  </span>
                  <div className="mt-1.5 flex items-center gap-3">
                    {beforePreviewUrl && (
                      <img
                        src={beforePreviewUrl}
                        alt="Before work preview"
                        className="h-11 w-11 rounded-lg border border-white/15 object-cover"
                      />
                    )}
                    <label
                      htmlFor="pf-before-photo"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      {beforePreviewUrl ? 'Change Before' : 'Upload Before'}
                    </label>
                    <input
                      id="pf-before-photo"
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePortfolioPhotoSelect(e, 'before')}
                      className="sr-only"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-300">
                    After Completion Photo (Optional)
                  </span>
                  <div className="mt-1.5 flex items-center gap-3">
                    {afterPreviewUrl && (
                      <img
                        src={afterPreviewUrl}
                        alt="After completion preview"
                        className="h-11 w-11 rounded-lg border border-emerald-500/35 object-cover"
                      />
                    )}
                    <label
                      htmlFor="pf-after-photo"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      {afterPreviewUrl ? 'Change After' : 'Upload After'}
                    </label>
                    <input
                      id="pf-after-photo"
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePortfolioPhotoSelect(e, 'after')}
                      className="sr-only"
                    />
                  </div>
                </div>

                <FormField id="pf-video-url" label="Work Video Link (Optional)">
                  <input
                    id="pf-video-url"
                    type="url"
                    value={portfolioVideoUrl}
                    onChange={(e) => setPortfolioVideoUrl(e.target.value)}
                    placeholder="https://..."
                    className={INPUT_BASE_CLASS}
                  />
                </FormField>
              </div>

              <div className="mt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPortfolioForm(false)}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAddingPortfolio}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {isAddingPortfolio ? 'Saving...' : 'Save Sample'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-5">
            {worker.portfolioSamples.length === 0 ? (
              <StateFeedback
                variant="empty"
                title="No work portfolio samples added yet"
                description="Add a completed project above so customers viewing your public KAAM-ID profile can see proof of your craft."
                actionLabel="Add Your First Work Sample"
                onAction={() => setShowPortfolioForm(true)}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {worker.portfolioSamples.map((sample, index) => (
                  <BeforeAfterPortfolioCard
                    key={sample.id ?? `${sample.title}-${index}`}
                    sample={sample}
                    isRemoving={deletingSampleId === (sample.id ?? index)}
                    onRemove={() => void handleRemovePortfolioItem(sample.id ?? index)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <SkillAssessmentModal
        categoryId={worker.categoryId}
        open={showSkillCheck}
        onClose={() => setShowSkillCheck(false)}
        onPassed={() => setSkillCheckPassed(true)}
      />
    </section>
  )
}
