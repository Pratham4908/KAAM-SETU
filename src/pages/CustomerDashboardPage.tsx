import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  Edit3,
  ExternalLink,
  LogOut,
  MapPin,
  Save,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DemoModeBanner } from '../components/common/DemoModeBanner'
import { FormField, INPUT_BASE_CLASS, INPUT_ERROR_CLASS } from '../components/common/FormField'
import { StateFeedback } from '../components/common/StateFeedback'
import { WorkerAvatar } from '../components/common/WorkerAvatar'
import { useAuth } from '../context/AuthContext'
import type { CustomerProfileUpdateInput, DemoCustomerAccount } from '../types'
import { cn } from '../utils/cn'
import { validateCustomerProfileUpdate, type FieldErrors } from '../utils/validation'

export function CustomerDashboardPage() {
  const {
    user,
    logout,
    updateCustomerProfile,
    toggleSavedWorker,
    getAllPublicWorkers,
  } = useAuth()
  const navigate = useNavigate()

  const customer = user as DemoCustomerAccount
  const allWorkers = useMemo(() => getAllPublicWorkers(), [getAllPublicWorkers])

  const savedWorkers = useMemo(
    () => allWorkers.filter((worker) => customer.savedWorkerIds.includes(worker.id)),
    [allWorkers, customer.savedWorkerIds]
  )

  const discoverableWorkers = useMemo(
    () => allWorkers.filter((worker) => !customer.savedWorkerIds.includes(worker.id)).slice(0, 4),
    [allWorkers, customer.savedWorkerIds]
  )

  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [fullName, setFullName] = useState(customer.fullName)
  const [mobile, setMobile] = useState(customer.mobile)
  const [city, setCity] = useState(customer.city)
  const [locality, setLocality] = useState(customer.locality)
  const [profileErrors, setProfileErrors] = useState<
    FieldErrors<keyof CustomerProfileUpdateInput>
  >({})
  const [statusBanner, setStatusBanner] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isSavingProfile, setIsSavingProfile] = useState(false)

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
      setStatusBanner('Customer profile updated in demo storage.')
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update profile.')
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handleToggleSave = async (workerId: string, workerName: string) => {
    setActionError(null)
    setStatusBanner(null)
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
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <section className="bg-setu-grid min-h-[85vh] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <DemoModeBanner
          description="This Customer Dashboard persists your saved workers and profile settings in browser localStorage for demo purposes."
        />

        {/* Header */}
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-3xl border border-white/15 bg-[#0B1429]/95 p-6 shadow-xl sm:flex-row sm:items-center">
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
            <Link
              to="/#featured-workers"
              className="gradient-bg-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 sm:text-sm"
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

        {/* Main Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left: Saved Workers + Quick Discover */}
          <div className="space-y-6 lg:col-span-8">
            {/* Search Workers CTA Banner */}
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-orange-500/25 bg-gradient-to-br from-[#0F1B36] to-[#0B1429] p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Find Verified Skilled Workers Near {customer.city}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  Inspect worker profiles, verify QR KAAM-IDs, and shortlist reliable tradespeople.
                </p>
              </div>
              <Link
                to="/#featured-workers"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/15 px-4 py-2.5 text-xs font-bold text-orange-100 transition hover:bg-orange-500/25 sm:text-sm"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Browse Skilled Workers
              </Link>
            </div>

            {/* Saved Workers */}
            <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display inline-flex items-center gap-2 text-lg font-bold text-white">
                    <BookmarkCheck className="h-5 w-5 text-orange-400" aria-hidden="true" />
                    Saved Workers ({savedWorkers.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Your shortlisted skilled workers saved in this browser.
                  </p>
                </div>
              </div>

              <div className="mt-5">
                {savedWorkers.length === 0 ? (
                  <StateFeedback
                    variant="empty"
                    title="No saved workers yet"
                    description="Bookmark workers from the quick picks below or any public /worker/:id profile to shortlist them here."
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
                            onClick={() => void handleToggleSave(worker.id, worker.name)}
                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-400 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Suggestions to Save */}
              {discoverableWorkers.length > 0 && (
                <div className="mt-7 border-t border-white/10 pt-5">
                  <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                    Available Worker Profiles to Bookmark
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
                          onClick={() => void handleToggleSave(worker.id, worker.name)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-orange-500/35 bg-orange-500/12 px-2.5 py-1.5 text-xs font-semibold text-orange-200 transition hover:bg-orange-500/25"
                        >
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          Save
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Profile Management + Job Postings Section */}
          <div className="space-y-6 lg:col-span-4">
            {/* Profile Management */}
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
                <form onSubmit={(e) => void handleSaveProfile(e)} noValidate className="mt-4 space-y-3.5">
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

            {/* My Job Postings Placeholder (Milestone 3) */}
            <div className="rounded-3xl border border-white/12 bg-[#0B1429]/95 p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display inline-flex items-center gap-2 text-lg font-bold text-white">
                  <Briefcase className="h-4.5 w-4.5 text-pink-400" aria-hidden="true" />
                  My Job Postings
                </h2>
                <span className="rounded-full border border-pink-500/30 bg-pink-500/12 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-pink-200 uppercase">
                  Milestone 3
                </span>
              </div>

              <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-[#060B18]/80 p-4">
                <p className="text-xs leading-relaxed text-slate-300">
                  No active job postings yet. Posting job requirements and reviewing worker
                  applications will launch in <strong>Milestone 3</strong>.
                </p>
                <Link
                  to="/jobs"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-orange-300 hover:text-orange-200"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Explore Job Marketplace Roadmap
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
