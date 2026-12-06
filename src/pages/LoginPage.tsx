import { AlertCircle, ArrowRight, Eye, EyeOff, Info, LogIn, ShieldCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { FormField, INPUT_BASE_CLASS, INPUT_ERROR_CLASS } from '../components/common/FormField'
import { useAuth } from '../context/AuthContext'
import { isSupabaseConfigured, SUPABASE_CONFIG_ERROR } from '../lib/supabase'
import { cn } from '../utils/cn'
import { validateLogin, type FieldErrors } from '../utils/validation'

interface LoginLocationState {
  from?: string
  authNotice?: string
}

function getAuthRedirectErrorMessage(search: string, hash: string): string | null {
  const queryParams = new URLSearchParams(search)
  const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash)
  const errorCode = hashParams.get('error_code') ?? queryParams.get('error_code')
  const errorDesc =
    hashParams.get('error_description') ?? queryParams.get('error_description')

  if (!errorCode && !errorDesc) return null
  if (errorCode === 'otp_expired' || errorDesc?.toLowerCase().includes('expired')) {
    return 'Your email confirmation link has expired or was already used. Please sign in or register again.'
  }
  return errorDesc ?? 'Authentication verification could not be completed. Please try signing in.'
}

export function LoginPage() {
  const { user, isInitializing, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = (location.state as LoginLocationState | null) ?? null

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors<'email' | 'password'>>({})
  const [submitError, setSubmitError] = useState<string | null>(() =>
    getAuthRedirectErrorMessage(location.search, location.hash)
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isInitializing) {
    return (
      <section className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div
          role="status"
          aria-live="polite"
          className="rounded-3xl border border-white/15 bg-[#0B1429]/95 p-8 text-center shadow-2xl"
        >
          <p className="font-display text-lg font-bold text-white">Verifying session</p>
          <p className="mt-2 text-sm text-slate-300">
            Checking your KAAM-SETU Supabase session...
          </p>
        </div>
      </section>
    )
  }

  if (user) {
    const target = user.role === 'worker' ? '/worker-dashboard' : '/customer-dashboard'
    return <Navigate to={target} replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitError(null)

    const validationErrors = validateLogin({ email, password })
    setErrors(validationErrors)
    if (Object.values(validationErrors).some(Boolean)) {
      return
    }

    setIsSubmitting(true)
    try {
      const signedInUser = await login({ email, password })
      const roleDashboard =
        signedInUser.role === 'worker' ? '/worker-dashboard' : '/customer-dashboard'
      navigate(roleDashboard, { replace: true })
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="bg-setu-grid relative min-h-[78vh] py-14 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 left-1/2 h-[320px] w-[540px] -translate-x-1/2 rounded-full bg-orange-500/12 blur-[130px]"
      />

      <div className="relative mx-auto max-w-lg px-4 sm:px-6">
        <div className="text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-orange-500/35 bg-orange-500/15 text-orange-400">
            <LogIn className="h-5.5 w-5.5" aria-hidden="true" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Sign In to <span className="gradient-text-brand">KAAM-SETU</span>
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Access your Worker KAAM-ID or Customer dashboard with your registered credentials.
          </p>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3 text-xs leading-relaxed text-emerald-100 sm:text-sm">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <div>
            <span className="font-semibold text-emerald-200">Supabase Auth Session: </span>
            <span className="text-emerald-100/90">
              Sign in with your registered email and password. Sessions remain active securely
              across refreshes.
            </span>
          </div>
        </div>

        {isSupabaseConfigured === false && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/12 px-4 py-3 text-xs font-medium text-amber-200 sm:text-sm"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span>{SUPABASE_CONFIG_ERROR}</span>
          </div>
        )}

        {locationState?.authNotice && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-orange-500/35 bg-orange-500/12 px-4 py-3 text-xs font-medium text-orange-200 sm:text-sm"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" />
            <span>{locationState.authNotice}</span>
          </div>
        )}

        <div className="mt-6 rounded-3xl border border-white/15 bg-[#0B1429]/95 p-6 shadow-2xl sm:p-8">
          {submitError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/12 px-4 py-3 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
            <FormField
              id="login-email"
              label="Registered Email Address"
              required
              error={errors.email}
            >
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setErrors((prev) => ({ ...prev, email: undefined }))
                  if (submitError) setSubmitError(null)
                }}
                placeholder="e.g. ramesh@example.com"
                aria-invalid={Boolean(errors.email)}
                className={cn(INPUT_BASE_CLASS, errors.email && INPUT_ERROR_CLASS)}
              />
            </FormField>

            <FormField id="login-password" label="Password" required error={errors.password}>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setErrors((prev) => ({ ...prev, password: undefined }))
                    if (submitError) setSubmitError(null)
                  }}
                  placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="gradient-bg-brand inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-orange-500/25 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
              <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-slate-400">
            New to KAAM-SETU?{' '}
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <Link
                to="/register?role=worker"
                className="rounded-xl border border-orange-500/35 bg-orange-500/12 px-3 py-2 text-xs font-semibold text-orange-200 transition hover:bg-orange-500/20"
              >
                Register as Worker
              </Link>
              <Link
                to="/register?role=customer"
                className="rounded-xl border border-pink-500/35 bg-pink-500/12 px-3 py-2 text-xs font-semibold text-pink-200 transition hover:bg-pink-500/20"
              >
                Register as Customer
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
