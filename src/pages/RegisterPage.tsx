import {
  AlertCircle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Hammer,
  MailCheck,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AiProfileAssistant } from '../components/ai/AiProfileAssistant'
import { FormField, INPUT_BASE_CLASS, INPUT_ERROR_CLASS } from '../components/common/FormField'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { isSupabaseConfigured, SUPABASE_CONFIG_ERROR } from '../lib/supabase'
import { INDIAN_LANGUAGES, WORKER_CATEGORIES } from '../data/sampleLandingData'
import type {
  AiGeneratedWorkerProfile,
  CustomerRegistrationInput,
  TradeCategoryId,
  UserRole,
  WorkerRegistrationInput,
} from '../types'
import { cn } from '../utils/cn'
import { processProfilePhotoFile } from '../utils/imageHelper'
import {
  validateCustomerRegistration,
  validateWorkerRegistration,
  type FieldErrors,
} from '../utils/validation'

type WorkerCategoryExcludeAll = Exclude<TradeCategoryId, 'all'>

export function RegisterPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user, logout, registerWorker, registerCustomer } = useAuth()
  const { t } = useLanguage()

  const role: UserRole =
    searchParams.get('role') === 'customer' ? 'customer' : 'worker'

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null)

  // Shared fields
  const [fullName, setFullName] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [city, setCity] = useState('')
  const [locality, setLocality] = useState('')

  // Worker-specific fields
  const [categoryId, setCategoryId] = useState<WorkerCategoryExcludeAll>('electrical')
  const [tradeTitle, setTradeTitle] = useState('Electrician & Wiring Specialist')
  const [tradeTitleTouched, setTradeTitleTouched] = useState(false)
  const [skills, setSkills] = useState<string[]>([])
  const [skillDraft, setSkillDraft] = useState('')
  const [experienceYears, setExperienceYears] = useState('3')
  const [languages, setLanguages] = useState<string[]>(['Hindi'])
  const [customLanguageDraft, setCustomLanguageDraft] = useState('')
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined)
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)

  const [workerErrors, setWorkerErrors] = useState<
    FieldErrors<keyof WorkerRegistrationInput>
  >({})
  const [customerErrors, setCustomerErrors] = useState<
    FieldErrors<keyof CustomerRegistrationInput>
  >({})

  const activeCategory = WORKER_CATEGORIES.find((c) => c.id === categoryId)

  const handleRoleSwitch = (nextRole: UserRole) => {
    setSearchParams({ role: nextRole })
    setSubmitError(null)
    setWorkerErrors({})
    setCustomerErrors({})
  }

  const handleApplyAiProfile = (generated: AiGeneratedWorkerProfile) => {
    setCategoryId(generated.categoryId)
    setTradeTitleTouched(true)
    setTradeTitle(generated.tradeTitle)
    setSkills(generated.skills)
    setExperienceYears(String(generated.experienceYears))
    if (generated.city) setCity(generated.city)
    if (generated.locality) setLocality(generated.locality)
    if (generated.languages.length > 0) setLanguages(generated.languages)
    setWorkerErrors((prev) => ({
      ...prev,
      categoryId: undefined,
      tradeTitle: undefined,
      skills: undefined,
      experienceYears: undefined,
      languages: undefined,
    }))
  }

  const clearFieldError = (field: string) => {
    setWorkerErrors((prev) => ({ ...prev, [field]: undefined }))
    setCustomerErrors((prev) => ({ ...prev, [field]: undefined }))
    if (submitError) setSubmitError(null)
  }

  const handleCategoryChange = (nextCategoryId: WorkerCategoryExcludeAll) => {
    setCategoryId(nextCategoryId)
    clearFieldError('categoryId')
    if (!tradeTitleTouched) {
      const cat = WORKER_CATEGORIES.find((c) => c.id === nextCategoryId)
      if (cat) {
        setTradeTitle(cat.name)
      }
    }
  }

  const addSkill = (rawSkill: string) => {
    const clean = rawSkill.trim()
    if (!clean) return
    if (!skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkills((prev) => [...prev, clean])
    }
    setSkillDraft('')
    clearFieldError('skills')
  }

  const removeSkill = (target: string) => {
    setSkills((prev) => prev.filter((item) => item !== target))
  }

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? prev.filter((item) => item !== lang) : [...prev, lang]
    )
    clearFieldError('languages')
  }

  const addCustomLanguage = () => {
    const clean = customLanguageDraft.trim()
    if (!clean) return
    if (!languages.some((l) => l.toLowerCase() === clean.toLowerCase())) {
      setLanguages((prev) => [...prev, clean])
    }
    setCustomLanguageDraft('')
    clearFieldError('languages')
  }

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setPhotoError(null)
    try {
      const processed = await processProfilePhotoFile(file)
      setPhotoDataUrl(processed.dataUrl)
      setPhotoFile(processed.file)
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Unable to process image.')
    } finally {
      event.target.value = ''
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitError(null)

    if (role === 'worker') {
      const mergedSkills = skillDraft.trim()
        ? Array.from(new Set([...skills, skillDraft.trim()]))
        : skills

      const payload: WorkerRegistrationInput = {
        fullName,
        mobile,
        email,
        password,
        confirmPassword,
        categoryId,
        tradeTitle,
        skills: mergedSkills,
        experienceYears: experienceYears.trim() === '' ? Number.NaN : Number(experienceYears),
        city,
        locality,
        languages,
        photoDataUrl,
        photoFile,
      }

      const validationErrors = validateWorkerRegistration(payload)
      setWorkerErrors(validationErrors)
      if (Object.values(validationErrors).some(Boolean)) {
        return
      }

      setIsSubmitting(true)
      try {
        const result = await registerWorker(payload)
        if (result.needsEmailConfirmation) {
          setConfirmationEmail(email.trim().toLowerCase())
          return
        }
        navigate('/worker-dashboard', { replace: true })
      } catch (err) {
        setSubmitError(err instanceof Error ? err.message : 'Registration failed.')
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    const payload: CustomerRegistrationInput = {
      fullName,
      mobile,
      email,
      password,
      confirmPassword,
      city,
      locality,
    }

    const validationErrors = validateCustomerRegistration(payload)
    setCustomerErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      return
    }

    setIsSubmitting(true)
    try {
      const result = await registerCustomer(payload)
      if (result.needsEmailConfirmation) {
        setConfirmationEmail(email.trim().toLowerCase())
        return
      }
      navigate('/customer-dashboard', { replace: true })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Registration failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const errors = role === 'worker' ? workerErrors : customerErrors

  if (confirmationEmail) {
    return (
      <section className="bg-setu-grid relative min-h-[78vh] py-14 sm:py-20">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <div className="rounded-3xl border border-emerald-500/30 bg-[#0B1429]/95 p-7 text-center shadow-2xl sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-400">
              <MailCheck className="h-7 w-7" aria-hidden="true" />
            </div>
            <h1 className="font-display mt-5 text-2xl font-extrabold text-white sm:text-3xl">
              Confirm Your Email Address
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Your KAAM-SETU account and profile have been created for{' '}
              <strong className="text-white">{confirmationEmail}</strong>. Please click the
              verification link sent to your inbox, then sign in to open your dashboard.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/login"
                className="gradient-bg-brand inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20"
              >
                Continue to Sign In
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-setu-grid relative min-h-[82vh] py-12 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[340px] w-[620px] -translate-x-1/2 rounded-full bg-orange-500/12 blur-[130px]"
      />

      <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold tracking-widest text-orange-300 uppercase">
            {t.register.eyebrow}
          </p>
          <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {t.register.titleLead}{' '}
            <span className="gradient-text-brand">{t.register.titleHighlight}</span>
          </h1>
          <p className="mt-2.5 text-sm text-slate-300 sm:text-base">{t.register.subtitle}</p>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3 text-xs leading-relaxed text-emerald-100 sm:text-sm">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <div>
            <span className="font-semibold text-emerald-200">Secured by Supabase Auth: </span>
            <span className="text-emerald-100/90">
              Accounts, profiles, portfolios, and jobs are persisted in PostgreSQL with Row Level
              Security.
            </span>
          </div>
        </div>

        {user && (
          <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-emerald-100">
              <UserCheck className="h-4.5 w-4.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>
                Currently signed in as <strong>{user.fullName}</strong> ({user.role}).
              </span>
            </div>
            <div className="flex gap-2">
              <Link
                to={user.role === 'worker' ? '/worker-dashboard' : '/customer-dashboard'}
                className="rounded-xl bg-emerald-500/25 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-500/35"
              >
                Go to Dashboard
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Logout to Register New
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 rounded-3xl border border-white/15 bg-[#0B1429]/95 p-6 shadow-2xl sm:p-8">
          {/* Role selector tabs */}
          <div
            role="tablist"
            aria-label="Choose account role"
            className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-[#060B18] p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'worker'}
              onClick={() => handleRoleSwitch('worker')}
              className={cn(
                'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm',
                role === 'worker'
                  ? 'gradient-bg-brand text-white shadow-lg shadow-orange-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )}
            >
              <Hammer className="h-4 w-4" aria-hidden="true" />
              {t.register.workerTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'customer'}
              onClick={() => handleRoleSwitch('customer')}
              className={cn(
                'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm',
                role === 'customer'
                  ? 'gradient-bg-brand text-white shadow-lg shadow-orange-500/20'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )}
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              {t.register.customerTab}
            </button>
          </div>

          {role === 'worker' && (
            <AiProfileAssistant onApplyProfile={handleApplyAiProfile} className="mt-6" />
          )}

          {isSupabaseConfigured === false && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/12 px-4 py-3 text-xs font-medium text-amber-200 sm:text-sm"
            >
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-400" aria-hidden="true" />
              <span>{SUPABASE_CONFIG_ERROR}</span>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/12 px-4 py-3 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-5">
            {/* Common Identity & Contact */}
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="reg-full-name"
                label="Full Name"
                required
                error={errors.fullName}
              >
                <input
                  id="reg-full-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value)
                    clearFieldError('fullName')
                  }}
                  placeholder={role === 'worker' ? 'e.g. Ramesh Kulkarni' : 'e.g. Ananya Deshmukh'}
                  aria-invalid={Boolean(errors.fullName)}
                  className={cn(INPUT_BASE_CLASS, errors.fullName && INPUT_ERROR_CLASS)}
                />
              </FormField>

              <FormField
                id="reg-mobile"
                label="Indian Mobile Number"
                required
                error={errors.mobile}
                hint="10 digits starting with 6–9 (shared only upon accepted job)"
              >
                <input
                  id="reg-mobile"
                  type="tel"
                  autoComplete="tel"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value)
                    clearFieldError('mobile')
                  }}
                  placeholder="e.g. 9876543210"
                  aria-invalid={Boolean(errors.mobile)}
                  className={cn(INPUT_BASE_CLASS, errors.mobile && INPUT_ERROR_CLASS)}
                />
              </FormField>
            </div>

            <FormField id="reg-email" label="Email Address" required error={errors.email}>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  clearFieldError('email')
                }}
                placeholder="e.g. name@example.com"
                aria-invalid={Boolean(errors.email)}
                className={cn(INPUT_BASE_CLASS, errors.email && INPUT_ERROR_CLASS)}
              />
            </FormField>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="reg-password"
                label="Password"
                required
                error={errors.password}
                hint="Minimum 6 characters"
              >
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      clearFieldError('password')
                    }}
                    placeholder="Create a password"
                    aria-invalid={Boolean(errors.password)}
                    className={cn(
                      INPUT_BASE_CLASS,
                      'pr-10',
                      errors.password && INPUT_ERROR_CLASS
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </FormField>

              <FormField
                id="reg-confirm-password"
                label="Confirm Password"
                required
                error={errors.confirmPassword}
              >
                <div className="relative">
                  <input
                    id="reg-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value)
                      clearFieldError('confirmPassword')
                    }}
                    placeholder="Re-enter password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    className={cn(
                      INPUT_BASE_CLASS,
                      'pr-10',
                      errors.confirmPassword && INPUT_ERROR_CLASS
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 hover:text-white"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </FormField>
            </div>

            {/* City & Locality */}
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="reg-city" label="City / Town" required error={errors.city}>
                <input
                  id="reg-city"
                  type="text"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value)
                    clearFieldError('city')
                  }}
                  placeholder="e.g. Pune"
                  aria-invalid={Boolean(errors.city)}
                  className={cn(INPUT_BASE_CLASS, errors.city && INPUT_ERROR_CLASS)}
                />
              </FormField>

              <FormField
                id="reg-locality"
                label="Locality / Area"
                required
                error={errors.locality}
              >
                <input
                  id="reg-locality"
                  type="text"
                  value={locality}
                  onChange={(e) => {
                    setLocality(e.target.value)
                    clearFieldError('locality')
                  }}
                  placeholder="e.g. Kothrud"
                  aria-invalid={Boolean(errors.locality)}
                  className={cn(INPUT_BASE_CLASS, errors.locality && INPUT_ERROR_CLASS)}
                />
              </FormField>
            </div>

            {/* Worker-specific sections */}
            {role === 'worker' && (
              <div className="space-y-5 border-t border-white/10 pt-5">
                <h2 className="font-display text-base font-bold text-white">
                  Trade &amp; Skill Details
                </h2>

                <div className="grid gap-5 sm:grid-cols-3">
                  <FormField
                    id="reg-category"
                    label="Profession / Trade"
                    required
                    error={workerErrors.categoryId}
                  >
                    <select
                      id="reg-category"
                      value={categoryId}
                      onChange={(e) =>
                        handleCategoryChange(e.target.value as WorkerCategoryExcludeAll)
                      }
                      className={cn(
                        INPUT_BASE_CLASS,
                        workerErrors.categoryId && INPUT_ERROR_CLASS
                      )}
                    >
                      {WORKER_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} ({cat.regionalLabel})
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField
                    id="reg-trade-title"
                    label="Specialization Title"
                    required
                    error={workerErrors.tradeTitle}
                  >
                    <input
                      id="reg-trade-title"
                      type="text"
                      value={tradeTitle}
                      onChange={(e) => {
                        setTradeTitleTouched(true)
                        setTradeTitle(e.target.value)
                        clearFieldError('tradeTitle')
                      }}
                      placeholder="e.g. Master Electrician"
                      aria-invalid={Boolean(workerErrors.tradeTitle)}
                      className={cn(
                        INPUT_BASE_CLASS,
                        workerErrors.tradeTitle && INPUT_ERROR_CLASS
                      )}
                    />
                  </FormField>

                  <FormField
                    id="reg-experience"
                    label="Years of Experience"
                    required
                    error={workerErrors.experienceYears}
                  >
                    <input
                      id="reg-experience"
                      type="number"
                      min={0}
                      max={60}
                      value={experienceYears}
                      onChange={(e) => {
                        setExperienceYears(e.target.value)
                        clearFieldError('experienceYears')
                      }}
                      aria-invalid={Boolean(workerErrors.experienceYears)}
                      className={cn(
                        INPUT_BASE_CLASS,
                        workerErrors.experienceYears && INPUT_ERROR_CLASS
                      )}
                    />
                  </FormField>
                </div>

                {/* Skills builder */}
                <FormField
                  id="reg-skills-input"
                  label="Skills"
                  required
                  error={workerErrors.skills}
                  hint="Add skills below or tap suggested skills for your trade"
                >
                  <div className="flex gap-2">
                    <input
                      id="reg-skills-input"
                      type="text"
                      value={skillDraft}
                      onChange={(e) => setSkillDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addSkill(skillDraft)
                        }
                      }}
                      placeholder="Type a skill and press Add (e.g. Concealed Wiring)"
                      className={cn(
                        INPUT_BASE_CLASS,
                        workerErrors.skills && INPUT_ERROR_CLASS
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => addSkill(skillDraft)}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-orange-500/35 bg-orange-500/15 px-4 py-2 text-xs font-semibold text-orange-200 transition hover:bg-orange-500/25"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add
                    </button>
                  </div>

                  {activeCategory && (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-400">Suggestions:</span>
                      {activeCategory.popularSkills.map((suggestion) => {
                        const added = skills.some(
                          (s) => s.toLowerCase() === suggestion.toLowerCase()
                        )
                        return (
                          <button
                            key={suggestion}
                            type="button"
                            disabled={added}
                            onClick={() => addSkill(suggestion)}
                            className={cn(
                              'rounded-lg border px-2.5 py-1 text-[11px] font-medium transition',
                              added
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                : 'cursor-pointer border-white/10 bg-white/5 text-slate-300 hover:border-orange-500/40 hover:text-white'
                            )}
                          >
                            {added ? `✓ ${suggestion}` : `+ ${suggestion}`}
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {skills.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/35 bg-orange-500/15 px-2.5 py-1 text-xs font-semibold text-orange-100"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => removeSkill(skill)}
                            aria-label={`Remove ${skill}`}
                            className="cursor-pointer rounded text-orange-200 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </FormField>

                {/* Languages spoken */}
                <FormField
                  id="reg-language-custom"
                  label="Languages Spoken"
                  required
                  error={workerErrors.languages}
                >
                  <div className="flex flex-wrap gap-2">
                    {INDIAN_LANGUAGES.map((lang) => {
                      const active = languages.includes(lang)
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => toggleLanguage(lang)}
                          aria-pressed={active}
                          className={cn(
                            'cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition',
                            active
                              ? 'border-orange-500/60 bg-orange-500/20 text-orange-100'
                              : 'border-white/10 bg-[#060B18] text-slate-300 hover:border-white/25'
                          )}
                        >
                          {lang}
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-2.5 flex gap-2">
                    <input
                      id="reg-language-custom"
                      type="text"
                      value={customLanguageDraft}
                      onChange={(e) => setCustomLanguageDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          addCustomLanguage()
                        }
                      }}
                      placeholder="Add another regional language (e.g. Bhojpuri)"
                      className={INPUT_BASE_CLASS}
                    />
                    <button
                      type="button"
                      onClick={addCustomLanguage}
                      className="shrink-0 cursor-pointer rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                    >
                      Add
                    </button>
                  </div>
                </FormField>

                {/* Optional profile photograph */}
                <FormField
                  id="reg-photo"
                  label="Profile Photograph (Optional)"
                  error={photoError ?? undefined}
                  hint="JPG, PNG, or WebP. Uploaded securely to Supabase Storage."
                >
                  <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-white/15 bg-[#060B18]/80 p-4">
                    {photoDataUrl ? (
                      <img
                        src={photoDataUrl}
                        alt="Uploaded profile preview"
                        className="h-16 w-16 rounded-2xl border border-white/15 object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-[#0B1429] text-slate-400">
                        <Camera className="h-6 w-6" aria-hidden="true" />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2.5">
                      <label
                        htmlFor="reg-photo"
                        className="cursor-pointer rounded-xl border border-orange-500/35 bg-orange-500/15 px-3.5 py-2 text-xs font-semibold text-orange-200 transition hover:bg-orange-500/25"
                      >
                        {photoDataUrl ? 'Change Photo' : 'Upload Photo'}
                      </label>
                      <input
                        id="reg-photo"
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
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </FormField>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="gradient-bg-brand inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-orange-500/25 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
            >
              {isSubmitting
                ? 'Creating Account...'
                : role === 'worker'
                  ? t.register.submitWorker
                  : t.register.submitCustomer}
              <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
            </button>

            {role === 'worker' && (
              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Your KAAM-ID badge is generated automatically on registration.
              </p>
            )}
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already have a KAAM-SETU account?{' '}
            <Link to="/login" className="font-semibold text-orange-300 hover:text-orange-200">
              Sign in to your dashboard
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
