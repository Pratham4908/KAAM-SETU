import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  ExternalLink,
  IndianRupee,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plus,
  PlusCircle,
  Save,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AiWorkerMatcher } from '../components/ai/AiWorkerMatcher'
import { ActivityTimeline, type ActivityEventItem } from '../components/common/ActivityTimeline'
import { FormField, INPUT_BASE_CLASS, INPUT_ERROR_CLASS } from '../components/common/FormField'
import { StateFeedback } from '../components/common/StateFeedback'
import { WorkerAvatar } from '../components/common/WorkerAvatar'
import { useAuth } from '../context/AuthContext'
import { WORKER_CATEGORIES } from '../data/sampleLandingData'
import { useAsyncData } from '../hooks/useAsyncData'
import { supabaseService } from '../services/supabaseService'
import type {
  CreateJobInput,
  CustomerProfileUpdateInput,
  DemoCustomerAccount,
  JobApplicationRecord,
  JobApplicationStatus,
  JobBudgetType,
  JobRecord,
  JobStatus,
  TradeCategoryId,
  WorkerProfile,
} from '../types'
import { cn } from '../utils/cn'
import {
  validateCustomerProfileUpdate,
  validateJobCreation,
  type FieldErrors,
} from '../utils/validation'

type WorkerCategoryExcludeAll = Exclude<TradeCategoryId, 'all'>

const JOB_STATUS_STYLES: Record<JobStatus, string> = {
  open: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-200',
  in_progress: 'border-orange-500/35 bg-orange-500/15 text-orange-200',
  completed: 'border-sky-500/35 bg-sky-500/15 text-sky-200',
  closed: 'border-slate-500/35 bg-slate-500/15 text-slate-300',
}

const APP_STATUS_STYLES: Record<JobApplicationStatus, string> = {
  pending: 'border-slate-500/35 bg-slate-500/15 text-slate-200',
  shortlisted: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
  accepted: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
  rejected: 'border-rose-500/40 bg-rose-500/15 text-rose-200',
  withdrawn: 'border-slate-600/40 bg-slate-700/20 text-slate-400',
}

export function CustomerDashboardPage() {
  const {
    user,
    logout,
    updateCustomerProfile,
    toggleSavedWorker,
    fetchPublicWorkers,
  } = useAuth()
  const navigate = useNavigate()

  const customer = user as DemoCustomerAccount

  const {
    data: dashboardData,
    status: dashboardStatus,
    error: jobsError,
    refetch: loadDashboardData,
  } = useAsyncData<{
    workers: WorkerProfile[]
    jobs: JobRecord[]
    applicationsByJob: Record<string, JobApplicationRecord[]>
  }>(
    async () => {
      const [workersData, jobsData] = await Promise.all([
        fetchPublicWorkers(),
        supabaseService.fetchCustomerJobsAndApplications(customer.id),
      ])
      return {
        workers: workersData,
        jobs: jobsData.jobs,
        applicationsByJob: jobsData.applicationsByJob,
      }
    },
    { workers: [], jobs: [], applicationsByJob: {} },
    [customer.id, fetchPublicWorkers]
  )

  const allWorkers = dashboardData.workers
  const jobs = dashboardData.jobs
  const applicationsByJob = dashboardData.applicationsByJob
  const workersState = dashboardStatus
  const jobsState = dashboardStatus
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null)
  const [confirmDeleteJobId, setConfirmDeleteJobId] = useState<string | null>(null)
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({})
  const [managingAppId, setManagingAppId] = useState<string | null>(null)
  const [savingWorkerId, setSavingWorkerId] = useState<string | null>(null)
  const [updatingJobId, setUpdatingJobId] = useState<string | null>(null)

  // Post Job form state
  const [showPostJobForm, setShowPostJobForm] = useState(false)
  const [jobTitle, setJobTitle] = useState('')
  const [jobCategory, setJobCategory] = useState<WorkerCategoryExcludeAll>('electrical')
  const [jobCity, setJobCity] = useState(customer.city)
  const [jobLocality, setJobLocality] = useState(customer.locality)
  const [jobBudget, setJobBudget] = useState('1200')
  const [jobBudgetType, setJobBudgetType] = useState<JobBudgetType>('daily')
  const [jobDuration, setJobDuration] = useState('2-3 Days')
  const [jobStartDate, setJobStartDate] = useState('')
  const [jobSkills, setJobSkills] = useState<string[]>([])
  const [jobSkillDraft, setJobSkillDraft] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [jobErrors, setJobErrors] = useState<FieldErrors<keyof CreateJobInput>>({})
  const [isPostingJob, setIsPostingJob] = useState(false)

  // Profile Edit state
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [fullName, setFullName] = useState(customer.fullName)
  const [mobile, setMobile] = useState(customer.mobile)
  const [city, setCity] = useState(customer.city)
  const [locality, setLocality] = useState(customer.locality)
  const [profileErrors, setProfileErrors] = useState<
    FieldErrors<keyof CustomerProfileUpdateInput>
  >({})
  const [isSavingProfile, setIsSavingProfile] = useState(false)

  const [statusBanner, setStatusBanner] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const savedWorkers = useMemo(
    () => allWorkers.filter((worker) => customer.savedWorkerIds.includes(worker.id)),
    [allWorkers, customer.savedWorkerIds]
  )

  const discoverableWorkers = useMemo(
    () => allWorkers.filter((worker) => !customer.savedWorkerIds.includes(worker.id)).slice(0, 4),
    [allWorkers, customer.savedWorkerIds]
  )

  const selectedJobCategoryMeta = WORKER_CATEGORIES.find((c) => c.id === jobCategory)

  const activityEvents = useMemo<ActivityEventItem[]>(() => {
    const items: ActivityEventItem[] = []
    for (const job of jobs) {
      items.push({
        id: `job-${job.id}`,
        title: `Posted: ${job.title}`,
        detail: `${job.locality}, ${job.city} · Status: ${job.status.replace('_', ' ')} (${applicationsByJob[job.id]?.length ?? 0} applicants)`,
        timestamp: job.updatedAt,
        tone: job.status === 'open' ? 'highlight' : 'info',
      })
      for (const app of applicationsByJob[job.id] ?? []) {
        items.push({
          id: `app-${app.id}`,
          title:
            app.status === 'accepted'
              ? `Accepted ${app.worker?.name ?? 'Worker'} (Contact Unlocked)`
              : `Application ${app.status}: ${app.worker?.name ?? 'Worker'}`,
          detail: `${job.title} · Proposed ₹${app.proposedRateInr.toLocaleString('en-IN')}`,
          timestamp: app.updatedAt,
          tone: app.status === 'accepted' ? 'success' : 'info',
        })
      }
    }
    return items.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  }, [jobs, applicationsByJob])

  const openEditProfile = () => {
    setFullName(customer.fullName)
    setMobile(customer.mobile)
    setCity(customer.city)
    setLocality(customer.locality)
    setProfileErrors({})
    setActionError(null)
    setIsEditingProfile(true)
  }

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setActionError(null)
    setStatusBanner(null)

    const payload: CustomerProfileUpdateInput = {
      fullName,
      mobile,
      city,
      locality,
    }

    const validationErrors = validateCustomerProfileUpdate(payload)
    setProfileErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      return
    }

    setIsSavingProfile(true)
    try {
      await updateCustomerProfile(payload)
      setIsEditingProfile(false)
      setStatusBanner('Customer profile updated in Supabase.')
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update profile.')
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handleToggleSave = async (workerId: string, workerName: string) => {
    setActionError(null)
    setStatusBanner(null)
    setSavingWorkerId(workerId)
    try {
      const updated = await toggleSavedWorker(workerId)
      const isNowSaved = updated.savedWorkerIds.includes(workerId)
      setStatusBanner(
        isNowSaved
          ? `Saved ${workerName} to your shortlist.`
          : `Removed ${workerName} from your saved workers.`
      )
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update saved workers.')
    } finally {
      setSavingWorkerId(null)
    }
  }

  const addJobSkill = () => {
    const clean = jobSkillDraft.trim()
    if (!clean) return
    if (!jobSkills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setJobSkills((prev) => [...prev, clean])
    }
    setJobSkillDraft('')
  }

  const handleCreateJob = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setActionError(null)
    setStatusBanner(null)

    const mergedSkills = jobSkillDraft.trim()
      ? Array.from(new Set([...jobSkills, jobSkillDraft.trim()]))
      : jobSkills

    const payload: CreateJobInput = {
      title: jobTitle,
      categoryId: jobCategory,
      description: jobDescription,
      city: jobCity,
      locality: jobLocality,
      budgetInr: jobBudget.trim() === '' ? Number.NaN : Number(jobBudget),
      budgetType: jobBudgetType,
      durationLabel: jobDuration,
      preferredStartDate: jobStartDate,
      requiredSkills: mergedSkills,
    }

    const validationErrors = validateJobCreation(payload)
    setJobErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      return
    }

    setIsPostingJob(true)
    try {
      await supabaseService.createJob(customer.id, payload)
      setJobTitle('')
      setJobDescription('')
      setJobSkills([])
      setJobSkillDraft('')
      setJobStartDate('')
      setShowPostJobForm(false)
      setStatusBanner('Job posted! Workers can now discover and apply on the Job Marketplace.')
      await loadDashboardData()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to create job.')
    } finally {
      setIsPostingJob(false)
    }
  }

  const handleJobStatusChange = async (jobId: string, nextStatus: JobStatus) => {
    setActionError(null)
    setStatusBanner(null)
    setUpdatingJobId(jobId)
    try {
      await supabaseService.updateJobStatus(customer.id, jobId, nextStatus)
      setStatusBanner(`Job status updated to "${nextStatus}".`)
      await loadDashboardData()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update job status.')
    } finally {
      setUpdatingJobId(null)
    }
  }

  const handleDeleteJob = async (jobId: string) => {
    setActionError(null)
    setStatusBanner(null)
    setUpdatingJobId(jobId)
    try {
      await supabaseService.deleteJob(customer.id, jobId)
      setConfirmDeleteJobId(null)
      setStatusBanner('Job posting deleted.')
      await loadDashboardData()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete job.')
    } finally {
      setUpdatingJobId(null)
    }
  }

  const handleManageApplication = async (
    app: JobApplicationRecord,
    nextStatus: Exclude<JobApplicationStatus, 'withdrawn'>
  ) => {
    setActionError(null)
    setStatusBanner(null)
    setManagingAppId(app.id)
    try {
      const note = noteDrafts[app.id] ?? app.customerNote
      await supabaseService.manageApplication(app.id, nextStatus, note)
      setStatusBanner(
        nextStatus === 'accepted'
          ? `Accepted ${app.worker?.name ?? 'applicant'} — contact details unlocked!`
          : `Application marked as "${nextStatus}".`
      )
      await loadDashboardData()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update application.')
    } finally {
      setManagingAppId(null)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <section className="bg-setu-grid min-h-[85vh] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/15 bg-[#0B1429]/95 p-6 shadow-xl sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full border border-pink-500/35 bg-pink-500/15 px-3 py-0.5 text-[11px] font-bold tracking-wider text-pink-200 uppercase">
              Customer Dashboard
            </span>
            <h1 className="font-display mt-2 text-2xl font-extrabold text-white sm:text-3xl">
              Namaste, {customer.fullName}
            </h1>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-300">
              <MapPin className="h-4 w-4 text-orange-400" aria-hidden="true" />
              {customer.locality}, {customer.city} · +91 {customer.mobile}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setShowPostJobForm((prev) => !prev)}
              className="gradient-bg-brand inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 sm:text-sm"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              {showPostJobForm ? 'Close Job Form' : 'Post a Job'}
            </button>
            <Link
              to="/workers"
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-500/35 bg-orange-500/15 px-4 py-2.5 text-xs font-semibold text-orange-100 hover:bg-orange-500/25 sm:text-sm"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search Workers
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

        {/* Post New Job Panel */}
        {showPostJobForm && (
          <div className="mt-6 rounded-3xl border border-orange-500/35 bg-[#0B1429]/95 p-6 shadow-2xl">
            <h2 className="font-display text-xl font-bold text-white">
              Post a New Job Requirement
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Published jobs become visible to skilled workers on the Job Marketplace.
            </p>

            <form
              onSubmit={(e) => void handleCreateJob(e)}
              noValidate
              className="mt-5 space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="job-title" label="Job Title" required error={jobErrors.title}>
                  <input
                    id="job-title"
                    type="text"
                    value={jobTitle}
                    onChange={(e) => {
                      setJobTitle(e.target.value)
                      setJobErrors((prev) => ({ ...prev, title: undefined }))
                    }}
                    placeholder="e.g. 2BHK MCB Panel Upgrade & Inverter Setup"
                    className={cn(INPUT_BASE_CLASS, jobErrors.title && INPUT_ERROR_CLASS)}
                  />
                </FormField>

                <FormField
                  id="job-category"
                  label="Required Trade Category"
                  required
                  error={jobErrors.categoryId}
                >
                  <select
                    id="job-category"
                    value={jobCategory}
                    onChange={(e) =>
                      setJobCategory(e.target.value as WorkerCategoryExcludeAll)
                    }
                    className={INPUT_BASE_CLASS}
                  >
                    {WORKER_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} ({cat.regionalLabel})
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <FormField id="job-city" label="City" required error={jobErrors.city}>
                  <input
                    id="job-city"
                    type="text"
                    value={jobCity}
                    onChange={(e) => {
                      setJobCity(e.target.value)
                      setJobErrors((prev) => ({ ...prev, city: undefined }))
                    }}
                    className={cn(INPUT_BASE_CLASS, jobErrors.city && INPUT_ERROR_CLASS)}
                  />
                </FormField>

                <FormField id="job-locality" label="Locality" required error={jobErrors.locality}>
                  <input
                    id="job-locality"
                    type="text"
                    value={jobLocality}
                    onChange={(e) => {
                      setJobLocality(e.target.value)
                      setJobErrors((prev) => ({ ...prev, locality: undefined }))
                    }}
                    className={cn(INPUT_BASE_CLASS, jobErrors.locality && INPUT_ERROR_CLASS)}
                  />
                </FormField>

                <FormField
                  id="job-budget"
                  label="Budget (₹)"
                  required
                  error={jobErrors.budgetInr}
                  hint={
                    selectedJobCategoryMeta
                      ? `Fair-pay guide: ${selectedJobCategoryMeta.typicalRateRange}`
                      : undefined
                  }
                >
                  <input
                    id="job-budget"
                    type="number"
                    min={200}
                    max={5000000}
                    value={jobBudget}
                    onChange={(e) => {
                      setJobBudget(e.target.value)
                      setJobErrors((prev) => ({ ...prev, budgetInr: undefined }))
                    }}
                    className={cn(INPUT_BASE_CLASS, jobErrors.budgetInr && INPUT_ERROR_CLASS)}
                  />
                </FormField>

                <FormField id="job-budget-type" label="Budget Type" required>
                  <select
                    id="job-budget-type"
                    value={jobBudgetType}
                    onChange={(e) => setJobBudgetType(e.target.value as JobBudgetType)}
                    className={INPUT_BASE_CLASS}
                  >
                    <option value="daily">Per Day</option>
                    <option value="fixed">Fixed Estimate</option>
                  </select>
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id="job-duration"
                  label="Estimated Duration"
                  required
                  error={jobErrors.durationLabel}
                >
                  <input
                    id="job-duration"
                    type="text"
                    value={jobDuration}
                    onChange={(e) => {
                      setJobDuration(e.target.value)
                      setJobErrors((prev) => ({ ...prev, durationLabel: undefined }))
                    }}
                    placeholder="e.g. 2-3 Days"
                    className={cn(
                      INPUT_BASE_CLASS,
                      jobErrors.durationLabel && INPUT_ERROR_CLASS
                    )}
                  />
                </FormField>

                <FormField id="job-start-date" label="Preferred Start Date (Optional)">
                  <input
                    id="job-start-date"
                    type="date"
                    value={jobStartDate}
                    onChange={(e) => setJobStartDate(e.target.value)}
                    className={INPUT_BASE_CLASS}
                  />
                </FormField>
              </div>

              <FormField id="job-skill-draft" label="Required Skills (Optional)">
                <div className="flex gap-2">
                  <input
                    id="job-skill-draft"
                    type="text"
                    value={jobSkillDraft}
                    onChange={(e) => setJobSkillDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addJobSkill()
                      }
                    }}
                    placeholder="e.g. MCB Panel, Earthing"
                    className={INPUT_BASE_CLASS}
                  />
                  <button
                    type="button"
                    onClick={addJobSkill}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-orange-500/35 bg-orange-500/15 px-3.5 py-2 text-xs font-semibold text-orange-200"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </button>
                </div>
                {jobSkills.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {jobSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-lg border border-orange-500/30 bg-orange-500/15 px-2.5 py-1 text-xs text-orange-100"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() =>
                            setJobSkills((prev) => prev.filter((item) => item !== skill))
                          }
                          aria-label={`Remove ${skill}`}
                          className="cursor-pointer hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </FormField>

              <FormField
                id="job-description"
                label="Work Scope & Instructions"
                required
                error={jobErrors.description}
              >
                <textarea
                  id="job-description"
                  rows={3}
                  value={jobDescription}
                  onChange={(e) => {
                    setJobDescription(e.target.value)
                    setJobErrors((prev) => ({ ...prev, description: undefined }))
                  }}
                  placeholder="Describe what needs to be done, material availability, and site timings..."
                  className={cn(
                    INPUT_BASE_CLASS,
                    jobErrors.description && INPUT_ERROR_CLASS
                  )}
                />
              </FormField>

              <div className="flex justify-end gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setShowPostJobForm(false)}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPostingJob}
                  className="gradient-bg-brand inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 disabled:opacity-60 sm:text-sm"
                >
                  {isPostingJob ? 'Publishing...' : 'Publish Job Posting'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Main Grid */}
        <AiWorkerMatcher workers={allWorkers} />

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left: My Job Postings + Applicants + Saved Workers */}
          <div className="space-y-6 lg:col-span-8">
            {/* My Job Postings & Application Management */}
            <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display inline-flex items-center gap-2 text-xl font-bold text-white">
                    <Briefcase className="h-5 w-5 text-pink-400" aria-hidden="true" />
                    My Job Postings &amp; Applicants ({jobs.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Post jobs, review applicants, and accept workers to unlock direct contact info.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPostJobForm(true)}
                  className="cursor-pointer rounded-xl border border-orange-500/35 bg-orange-500/15 px-3.5 py-2 text-xs font-semibold text-orange-200 hover:bg-orange-500/25"
                >
                  + Post New Job
                </button>
              </div>

              <div className="mt-5">
                {jobsState === 'loading' ? (
                  <StateFeedback
                    variant="loading"
                    title="Loading your posted jobs"
                    description="Fetching jobs and incoming worker applications..."
                    skeletonCount={2}
                  />
                ) : jobsState === 'error' ? (
                  <StateFeedback
                    variant="error"
                    title="Unable to load posted jobs"
                    description={jobsError ?? 'Something went wrong.'}
                    actionLabel="Retry"
                    onAction={() => void loadDashboardData()}
                  />
                ) : jobs.length === 0 ? (
                  <StateFeedback
                    variant="empty"
                    title="You haven't posted any jobs yet"
                    description="Post your first job requirement to receive applications from skilled workers."
                    actionLabel="Post Your First Job"
                    onAction={() => setShowPostJobForm(true)}
                  />
                ) : (
                  <div className="space-y-4">
                    {jobs.map((job) => {
                      const jobApps = applicationsByJob[job.id] ?? []
                      const isExpanded = expandedJobId === job.id
                      const category = WORKER_CATEGORIES.find((c) => c.id === job.categoryId)

                      return (
                        <div
                          key={job.id}
                          className="rounded-2xl border border-white/10 bg-[#060B18] p-5"
                        >
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={cn(
                                    'rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase',
                                    JOB_STATUS_STYLES[job.status]
                                  )}
                                >
                                  {job.status.replace('_', ' ')}
                                </span>
                                <span className="text-xs font-semibold text-orange-300">
                                  {category?.name ?? job.categoryId}
                                </span>
                              </div>
                              <h3 className="font-display mt-2 text-lg font-bold text-white">
                                {job.title}
                              </h3>
                              <p className="mt-1 text-xs text-slate-400">
                                {job.locality}, {job.city} · ₹{job.budgetInr.toLocaleString('en-IN')}
                                {job.budgetType === 'daily' ? '/day' : ' fixed'} · {job.durationLabel}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <label htmlFor={`status-${job.id}`} className="sr-only">
                                Update status for {job.title}
                              </label>
                              <select
                                id={`status-${job.id}`}
                                value={job.status}
                                disabled={updatingJobId === job.id}
                                onChange={(e) =>
                                  void handleJobStatusChange(job.id, e.target.value as JobStatus)
                                }
                                className="rounded-lg border border-white/15 bg-[#0B1429] px-2.5 py-1.5 text-xs font-semibold text-slate-200 focus:border-orange-500/60 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <option value="open">Open</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="closed">Closed</option>
                              </select>

                              {confirmDeleteJobId === job.id ? (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteJob(job.id)}
                                    className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteJobId(null)}
                                    className="cursor-pointer rounded-lg border border-white/15 px-2 py-1.5 text-xs text-slate-300"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteJobId(job.id)}
                                  aria-label={`Delete ${job.title}`}
                                  className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="mt-3 text-sm leading-relaxed text-slate-300">
                            {job.description}
                          </p>

                          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedJobId(isExpanded ? null : job.id)
                              }
                              className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-orange-300 hover:text-orange-200 sm:text-sm"
                            >
                              <Users className="h-4 w-4" aria-hidden="true" />
                              Manage Applicants ({jobApps.length})
                              {isExpanded ? (
                                <ChevronUp className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>

                          {isExpanded && (
                            <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                              {jobApps.length === 0 ? (
                                <p className="text-xs text-slate-400">
                                  No workers have applied to this job yet.
                                </p>
                              ) : (
                                jobApps.map((app) => (
                                  <div
                                    key={app.id}
                                    className="rounded-xl border border-white/10 bg-[#0B1429] p-4"
                                  >
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                      <div className="flex items-start gap-3">
                                        {app.worker && (
                                          <WorkerAvatar
                                            name={app.worker.name}
                                            initials={app.worker.initials}
                                            gradient={app.worker.avatarGradient}
                                            photoDataUrl={app.worker.photoDataUrl}
                                            size="sm"
                                          />
                                        )}
                                        <div>
                                          <div className="flex flex-wrap items-center gap-2">
                                            <Link
                                              to={`/worker/${app.workerId}`}
                                              className="font-display text-sm font-bold text-white hover:text-orange-300"
                                            >
                                              {app.worker?.name ?? 'Worker'}
                                            </Link>
                                            {app.worker && (
                                              <span className="font-mono text-[11px] text-slate-400">
                                                {app.worker.kaamId}
                                              </span>
                                            )}
                                          </div>
                                          {app.worker && (
                                            <p className="text-xs text-orange-300">
                                              {app.worker.tradeTitle} · {app.worker.experienceYears}{' '}
                                              yrs exp
                                            </p>
                                          )}
                                          <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-200">
                                            <IndianRupee className="h-3.5 w-3.5 text-orange-400" />
                                            Proposed: ₹{app.proposedRateInr.toLocaleString('en-IN')}
                                          </p>
                                        </div>
                                      </div>

                                      <span
                                        className={cn(
                                          'self-start rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase',
                                          APP_STATUS_STYLES[app.status]
                                        )}
                                      >
                                        {app.status}
                                      </span>
                                    </div>

                                    <p className="mt-3 text-xs leading-relaxed text-slate-300">
                                      {app.coverNote}
                                    </p>

                                    {app.status === 'accepted' && (
                                      app.unlockedContact ? (
                                        <div className="mt-3 rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-3 text-xs text-emerald-100">
                                          <p className="font-bold text-emerald-300">
                                            Worker Contact Unlocked
                                          </p>
                                          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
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

                                    {app.status !== 'withdrawn' && (
                                      <div className="mt-3 space-y-2.5 border-t border-white/10 pt-3">
                                        <div>
                                          <label htmlFor={`note-${app.id}`} className="sr-only">
                                            Note for applicant
                                          </label>
                                          <input
                                            id={`note-${app.id}`}
                                            type="text"
                                            value={noteDrafts[app.id] ?? app.customerNote}
                                            onChange={(e) =>
                                              setNoteDrafts((prev) => ({
                                                ...prev,
                                                [app.id]: e.target.value,
                                              }))
                                            }
                                            placeholder="Optional note to worker (e.g. Please call tomorrow at 9 AM)..."
                                            className={INPUT_BASE_CLASS}
                                          />
                                        </div>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <Link
                                            to={`/worker/${app.workerId}`}
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-300 hover:text-orange-200"
                                          >
                                            Inspect KAAM-ID Profile
                                            <ExternalLink className="h-3 w-3" />
                                          </Link>
                                          <div className="flex flex-wrap gap-2">
                                            <button
                                              type="button"
                                              disabled={managingAppId === app.id}
                                              onClick={() =>
                                                void handleManageApplication(app, 'shortlisted')
                                              }
                                              className="cursor-pointer rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                              {managingAppId === app.id ? 'Updating...' : 'Shortlist'}
                                            </button>
                                            <button
                                              type="button"
                                              disabled={managingAppId === app.id}
                                              onClick={() =>
                                                void handleManageApplication(app, 'accepted')
                                              }
                                              className="cursor-pointer rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                              {managingAppId === app.id ? 'Updating...' : 'Accept'}
                                            </button>
                                            <button
                                              type="button"
                                              disabled={managingAppId === app.id}
                                              onClick={() =>
                                                void handleManageApplication(app, 'rejected')
                                              }
                                              className="cursor-pointer rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                              {managingAppId === app.id ? 'Updating...' : 'Reject'}
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Saved Workers */}
            <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display inline-flex items-center gap-2 text-lg font-bold text-white">
                    <BookmarkCheck className="h-5 w-5 text-orange-400" aria-hidden="true" />
                    Saved Workers ({savedWorkers.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Your shortlisted skilled workers persisted in Supabase.
                  </p>
                </div>
                <Link
                  to="/workers"
                  className="text-xs font-semibold text-orange-300 hover:text-orange-200"
                >
                  Open Full Directory
                </Link>
              </div>

              <div className="mt-5">
                {workersState === 'loading' ? (
                  <StateFeedback
                    variant="loading"
                    title="Loading saved workers"
                    description="Fetching worker shortlist..."
                    skeletonCount={2}
                  />
                ) : savedWorkers.length === 0 ? (
                  <StateFeedback
                    variant="empty"
                    title="No saved workers yet"
                    description="Bookmark registered workers from the directory or quick picks below to shortlist them here."
                    actionLabel="Browse Worker Directory"
                    onAction={() => navigate('/workers')}
                  />
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {savedWorkers.map((worker) => (
                      <div
                        key={worker.id}
                        className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#060B18] p-4"
                      >
                        <div className="flex items-start gap-3">
                          <WorkerAvatar
                            name={worker.name}
                            initials={worker.initials}
                            gradient={worker.avatarGradient}
                            photoDataUrl={worker.photoDataUrl}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <h3 className="font-display truncate text-base font-bold text-white">
                              {worker.name}
                            </h3>
                            <p className="truncate text-xs font-semibold text-orange-300">
                              {worker.tradeTitle}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {worker.city} · ₹{worker.dailyRateInr}/day
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                          <Link
                            to={`/worker/${worker.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-300 hover:text-orange-200"
                          >
                            View Profile
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            disabled={savingWorkerId === worker.id}
                            onClick={() => void handleToggleSave(worker.id, worker.name)}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-400 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {savingWorkerId === worker.id ? 'Removing...' : 'Remove'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {discoverableWorkers.length > 0 && (
                <div className="mt-7 border-t border-white/10 pt-5">
                  <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                    Registered Workers to Bookmark
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {discoverableWorkers.map((worker) => (
                      <div
                        key={worker.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#060B18]/75 p-3"
                      >
                        <div className="min-w-0">
                          <Link
                            to={`/worker/${worker.id}`}
                            className="font-display block truncate text-sm font-bold text-white hover:text-orange-300"
                          >
                            {worker.name}
                          </Link>
                          <p className="truncate text-xs text-slate-400">
                            {worker.tradeTitle} · {worker.city}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={savingWorkerId === worker.id}
                          onClick={() => void handleToggleSave(worker.id, worker.name)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-orange-500/35 bg-orange-500/12 px-2.5 py-1.5 text-xs font-semibold text-orange-200 transition hover:bg-orange-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          {savingWorkerId === worker.id ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: AI Worker Matcher, Notifications & Profile Management */}
          <div className="space-y-6 lg:col-span-4">
            <ActivityTimeline title="Hiring Activity & Notifications" events={activityEvents} />

            <div className="rounded-3xl border border-orange-500/25 bg-gradient-to-br from-[#0F1B36] to-[#0B1429] p-6">
              <h2 className="font-display text-lg font-bold text-white">
                Search Skilled Workers
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Explore registered electricians, masons, plumbers, and technicians by city and
                verified reviews.
              </p>
              <Link
                to="/workers"
                className="gradient-bg-brand mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Open Worker Directory
              </Link>
            </div>

            <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-white">Profile Management</h2>
                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={openEditProfile}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form
                  onSubmit={(e) => void handleSaveProfile(e)}
                  noValidate
                  className="mt-4 space-y-3.5"
                >
                  <FormField
                    id="cust-edit-name"
                    label="Full Name"
                    required
                    error={profileErrors.fullName}
                  >
                    <input
                      id="cust-edit-name"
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
                    id="cust-edit-mobile"
                    label="Mobile Number"
                    required
                    error={profileErrors.mobile}
                  >
                    <input
                      id="cust-edit-mobile"
                      type="tel"
                      value={mobile}
                      onChange={(e) => {
                        setMobile(e.target.value)
                        setProfileErrors((prev) => ({ ...prev, mobile: undefined }))
                      }}
                      className={cn(INPUT_BASE_CLASS, profileErrors.mobile && INPUT_ERROR_CLASS)}
                    />
                  </FormField>

                  <FormField id="cust-edit-city" label="City" required error={profileErrors.city}>
                    <input
                      id="cust-edit-city"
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
                    id="cust-edit-locality"
                    label="Locality"
                    required
                    error={profileErrors.locality}
                  >
                    <input
                      id="cust-edit-locality"
                      type="text"
                      value={locality}
                      onChange={(e) => {
                        setLocality(e.target.value)
                        setProfileErrors((prev) => ({ ...prev, locality: undefined }))
                      }}
                      className={cn(INPUT_BASE_CLASS, profileErrors.locality && INPUT_ERROR_CLASS)}
                    />
                  </FormField>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="gradient-bg-brand inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      {isSavingProfile ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="rounded-xl border border-white/10 bg-[#060B18] p-3">
                    <dt className="text-xs text-slate-400">Name</dt>
                    <dd className="mt-0.5 font-semibold text-white">{customer.fullName}</dd>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#060B18] p-3">
                    <dt className="text-xs text-slate-400">Email</dt>
                    <dd className="mt-0.5 truncate font-medium text-slate-200">{customer.email}</dd>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#060B18] p-3">
                    <dt className="text-xs text-slate-400">Mobile &amp; Area</dt>
                    <dd className="mt-0.5 font-medium text-slate-200">
                      +91 {customer.mobile} · {customer.locality}, {customer.city}
                    </dd>
                  </div>
                </dl>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
