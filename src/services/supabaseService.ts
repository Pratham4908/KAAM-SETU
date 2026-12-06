import { SAMPLE_WORKERS } from '../data/sampleLandingData'
import { supabase } from '../lib/supabase'
import type {
  AppSession,
  AuthRegistrationResult,
  CreateApplicationInput,
  CreateJobInput,
  CreateReviewInput,
  CustomerProfileUpdateInput,
  CustomerRegistrationInput,
  DemoCustomerAccount,
  DemoUser,
  DemoWorkerAccount,
  JobApplicationRecord,
  JobApplicationStatus,
  JobBudgetType,
  JobRecord,
  JobStatus,
  LoginInput,
  PortfolioHighlight,
  TradeCategoryId,
  UnlockedContact,
  WorkerAvailability,
  WorkerProfile,
  WorkerProfileUpdateInput,
  WorkerRegistrationInput,
  WorkerReview,
} from '../types'
import { decodePortfolioItem, encodePortfolioSummary } from '../utils/portfolioMeta'
import { normalizeIndianMobile } from '../utils/validation'

type WorkerCategoryExcludeAll = Exclude<TradeCategoryId, 'all'>

const AVATAR_GRADIENTS = [
  'from-orange-500 via-rose-500 to-pink-600',
  'from-amber-500 via-orange-500 to-rose-600',
  'from-rose-500 via-pink-500 to-orange-500',
  'from-orange-400 via-rose-500 to-fuchsia-600',
]

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function buildInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'KS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function pickGradient(seed: string): string {
  let acc = 0
  for (let i = 0; i < seed.length; i += 1) {
    acc += seed.charCodeAt(i)
  }
  return AVATAR_GRADIENTS[acc % AVATAR_GRADIENTS.length]
}

export function formatSupabaseError(error: unknown, fallback: string): Error {
  if (error && typeof error === 'object') {
    const errObj = error as {
      message?: string
      code?: string
      details?: string
      status?: number
      name?: string
    }
    const rawMsg = errObj.message?.trim() ?? ''
    let msg = rawMsg || fallback
    if (rawMsg.startsWith('{')) {
      try {
        const parsed = JSON.parse(rawMsg) as {
          msg?: string
          message?: string
          error_description?: string
        }
        msg = parsed.msg || parsed.message || parsed.error_description || fallback
      } catch {
        // Keep rawMsg if it is not valid JSON
      }
    }
    const lower = msg.toLowerCase()
    const code = errObj.code?.toLowerCase() ?? ''
    const status = typeof errObj.status === 'number' ? errObj.status : undefined
    const isGenuineNetworkError =
      lower.includes('failed to fetch') ||
      lower.includes('networkerror') ||
      lower.includes('load failed') ||
      lower.includes('fetch failed') ||
      lower.includes('network request failed') ||
      (errObj.name === 'AuthRetryableFetchError' && (status === undefined || status === 0))

    if (isGenuineNetworkError) {
      return new Error(
        'Network error reaching authentication service. Please check your connection and try again.'
      )
    }
    if (code === 'user_already_exists' || lower.includes('user already registered')) {
      return new Error('An account with this email address is already registered. Please sign in.')
    }
    if (code === 'invalid_credentials' || lower.includes('invalid login credentials')) {
      return new Error('Invalid email or password. Please check your credentials and try again.')
    }
    if (code === 'email_not_confirmed' || lower.includes('email not confirmed')) {
      return new Error(
        'Please confirm your email address via the verification link sent to your inbox before signing in.'
      )
    }
    if (
      code === 'over_email_send_rate_limit' ||
      code === 'over_request_rate_limit' ||
      lower.includes('rate limit') ||
      lower.includes('only request this after')
    ) {
      return new Error(
        'Too many email or sign-in attempts. Please wait a minute before trying again.'
      )
    }
    if (code === 'weak_password' || lower.includes('password should be at least')) {
      return new Error('Password must be at least 6 characters long.')
    }
    if (code === 'otp_expired' || lower.includes('link is invalid or has expired')) {
      return new Error(
        'This email verification link has expired or is invalid. Please sign in or register again.'
      )
    }
    if (lower.includes('database error saving new user')) {
      return new Error(
        'Unable to complete registration. Your mobile number may already be registered with another account, or your profile details could not be saved.'
      )
    }
    if (msg.includes('already registered with another KAAM-SETU account') || errObj.code === '23505') {
      if (lower.includes('mobile')) {
        return new Error('This mobile number is already registered with another account.')
      }
      if (lower.includes('job_applications')) {
        return new Error('You have already applied to this job.')
      }
      return new Error(msg)
    }
    if (status !== undefined && status >= 500) {
      if (status >= 502) {
        return new Error(
          'Authentication service is temporarily unavailable. Please try again in a moment.'
        )
      }
      if (!rawMsg || rawMsg === '{}' || /^http\s*\d+$/i.test(rawMsg)) {
        return new Error(fallback)
      }
    }
    return new Error(msg)
  }
  return new Error(fallback)
}

function isInvalidAuthTokenError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const errObj = error as { status?: number; code?: string; name?: string }
  if (errObj.name === 'AuthRetryableFetchError') return false
  if (errObj.status === 401 || errObj.status === 403) return true
  const code = errObj.code?.toLowerCase() ?? ''
  return (
    code === 'user_not_found' ||
    code === 'bad_jwt' ||
    code === 'session_not_found' ||
    code === 'session_expired'
  )
}

async function uploadPortfolioMediaToStorage(
  userId: string,
  file: File,
  tag: 'before' | 'after'
): Promise<string> {
  const mime = file.type || 'image/jpeg'
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg'
  const filePath = `${userId}/portfolio-${tag}-${Date.now()}.${ext}`
  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, {
      contentType: mime,
      upsert: true,
    })

  if (uploadError) {
    throw formatSupabaseError(uploadError, 'Failed to upload project showcase photo.')
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)
  return data.publicUrl
}

async function uploadAvatarToStorage(userId: string, file: File): Promise<string> {
  const mime = file.type || 'image/jpeg'
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg'
  const filePath = `${userId}/avatar-${Date.now()}.${ext}`
  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, {
      contentType: mime,
      upsert: true,
    })

  if (uploadError) {
    throw formatSupabaseError(uploadError, 'Failed to upload profile photo.')
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)
  return data.publicUrl
}

async function loadAccountByUserId(userId: string, authEmail?: string): Promise<DemoUser | null> {
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  if (profileError) {
    throw formatSupabaseError(profileError, 'Unable to load profile.')
  }
  if (!profile) {
    return null
  }

  const { data: contact, error: contactError } = await supabase
    .from('user_contacts')
    .select('email, mobile')
    .eq('user_id', userId)
    .maybeSingle()

  if (contactError) {
    throw formatSupabaseError(contactError, 'Unable to load contact settings.')
  }

  const resolvedEmail = contact?.email || authEmail || ''
  const resolvedMobile = contact?.mobile || ''

  if (profile.role === 'worker') {
    const { data: workerRow, error: workerError } = await supabase
      .from('worker_profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    if (workerError) {
      throw formatSupabaseError(workerError, 'Unable to load worker trade profile.')
    }
    if (!workerRow) {
      return null
    }

    const { data: portfolioRows, error: portfolioError } = await supabase
      .from('portfolio_items')
      .select('*')
      .eq('worker_id', userId)
      .order('created_at', { ascending: false })

    if (portfolioError) {
      throw formatSupabaseError(portfolioError, 'Unable to load portfolio items.')
    }

    const workerAccount: DemoWorkerAccount = {
      id: profile.id,
      role: 'worker',
      fullName: profile.full_name,
      mobile: resolvedMobile,
      email: resolvedEmail,
      kaamId: workerRow.kaam_id,
      categoryId: workerRow.category_id as WorkerCategoryExcludeAll,
      tradeTitle: workerRow.trade_title,
      skills: workerRow.skills ?? [],
      experienceYears: workerRow.experience_years,
      dailyRateInr: workerRow.daily_rate_inr,
      city: profile.city,
      locality: profile.locality,
      state: profile.state || 'India',
      languages: workerRow.languages ?? ['Hindi'],
      bio: workerRow.bio ?? '',
      availability: workerRow.availability as WorkerAvailability,
      photoDataUrl: profile.avatar_url ?? undefined,
      portfolioSamples: (portfolioRows ?? []).map((item) =>
        decodePortfolioItem({
          id: item.id,
          title: item.title,
          location: item.location,
          duration: item.duration,
          summary: item.summary,
          createdAt: item.created_at,
        })
      ),
      createdAt: profile.created_at,
      updatedAt: profile.updated_at,
    }
    return workerAccount
  }

  const { data: savedRows, error: savedError } = await supabase
    .from('saved_workers')
    .select('worker_id')
    .eq('customer_id', userId)
    .order('created_at', { ascending: false })

  if (savedError) {
    throw formatSupabaseError(savedError, 'Unable to load saved workers.')
  }

  const customerAccount: DemoCustomerAccount = {
    id: profile.id,
    role: 'customer',
    fullName: profile.full_name,
    mobile: resolvedMobile,
    email: resolvedEmail,
    city: profile.city,
    locality: profile.locality,
    savedWorkerIds: (savedRows ?? []).map((row) => row.worker_id),
    createdAt: profile.created_at,
    updatedAt: profile.updated_at,
  }
  return customerAccount
}

export const supabaseService = {
  async getSessionAndUser(): Promise<{ session: AppSession | null; user: DemoUser | null }> {
    const {
      data: { session: rawSession },
      error: sessionError,
    } = await supabase.auth.getSession()

    if (sessionError) {
      throw formatSupabaseError(sessionError, 'Failed to read session.')
    }
    if (!rawSession) {
      return { session: null, user: null }
    }

    const {
      data: { user: authUser },
      error: authUserError,
    } = await supabase.auth.getUser()

    if (authUserError || !authUser) {
      if (isInvalidAuthTokenError(authUserError) || (!authUserError && !authUser)) {
        await supabase.auth.signOut({ scope: 'local' })
      }
      return { session: null, user: null }
    }

    const account = await loadAccountByUserId(authUser.id, authUser.email ?? undefined)
    if (!account) {
      return { session: null, user: null }
    }

    return {
      session: {
        userId: account.id,
        role: account.role,
        issuedAt: rawSession.user.last_sign_in_at ?? new Date().toISOString(),
        provider: 'supabase',
      },
      user: account,
    }
  },

  async registerWorker(input: WorkerRegistrationInput): Promise<AuthRegistrationResult> {
    const normalizedEmail = input.email.trim().toLowerCase()
    const normalizedMobile = normalizeIndianMobile(input.mobile)

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: input.password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          role: 'worker',
          full_name: input.fullName.trim(),
          mobile: normalizedMobile,
          city: input.city.trim(),
          locality: input.locality.trim(),
          category_id: input.categoryId,
          trade_title: input.tradeTitle.trim(),
          skills: input.skills.map((s) => s.trim()).filter(Boolean),
          languages: input.languages.map((l) => l.trim()).filter(Boolean),
          experience_years: Number(input.experienceYears),
        },
      },
    })

    if (error) {
      throw formatSupabaseError(error, 'Worker registration failed.')
    }

    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email is already registered. Please sign in instead.')
    }

    if (!data.session || !data.user) {
      return { user: null, needsEmailConfirmation: true }
    }

    if (input.photoFile) {
      try {
        const avatarUrl = await uploadAvatarToStorage(data.user.id, input.photoFile)
        await supabase
          .from('profiles')
          .update({ avatar_url: avatarUrl })
          .eq('id', data.user.id)
      } catch {
        // Non-blocking: user can also re-upload avatar from Worker Dashboard.
      }
    }

    const account = await loadAccountByUserId(data.user.id, data.user.email ?? normalizedEmail)
    return { user: account, needsEmailConfirmation: false }
  },

  async registerCustomer(input: CustomerRegistrationInput): Promise<AuthRegistrationResult> {
    const normalizedEmail = input.email.trim().toLowerCase()
    const normalizedMobile = normalizeIndianMobile(input.mobile)

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: input.password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          role: 'customer',
          full_name: input.fullName.trim(),
          mobile: normalizedMobile,
          city: input.city.trim(),
          locality: input.locality.trim(),
        },
      },
    })

    if (error) {
      throw formatSupabaseError(error, 'Customer registration failed.')
    }

    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email is already registered. Please sign in instead.')
    }

    if (!data.session || !data.user) {
      return { user: null, needsEmailConfirmation: true }
    }

    const account = await loadAccountByUserId(data.user.id, data.user.email ?? normalizedEmail)
    return { user: account, needsEmailConfirmation: false }
  },

  async login(input: LoginInput): Promise<{ session: AppSession; user: DemoUser }> {
    const normalizedEmail = input.email.trim().toLowerCase()
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: input.password,
    })

    if (error) {
      throw formatSupabaseError(error, 'Sign in failed.')
    }

    if (!data.user || !data.session) {
      throw new Error('Unable to establish an authenticated session.')
    }

    const account = await loadAccountByUserId(data.user.id, data.user.email ?? normalizedEmail)
    if (!account) {
      throw new Error('Your profile record could not be loaded.')
    }

    return {
      session: {
        userId: account.id,
        role: account.role,
        issuedAt: new Date().toISOString(),
        provider: 'supabase',
      },
      user: account,
    }
  },

  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut()
    if (error) {
      await supabase.auth.signOut({ scope: 'local' })
    }
  },

  async updateWorkerProfile(
    userId: string,
    input: WorkerProfileUpdateInput
  ): Promise<DemoWorkerAccount> {
    let nextAvatarUrl: string | null | undefined

    if (input.removePhoto) {
      nextAvatarUrl = null
    } else if (input.photoFile) {
      nextAvatarUrl = await uploadAvatarToStorage(userId, input.photoFile)
    }

    const profilePatch: {
      full_name: string
      city: string
      locality: string
      avatar_url?: string | null
    } = {
      full_name: input.fullName.trim(),
      city: input.city.trim(),
      locality: input.locality.trim(),
    }
    if (nextAvatarUrl !== undefined) {
      profilePatch.avatar_url = nextAvatarUrl
    }

    const { error: profileError } = await supabase
      .from('profiles')
      .update(profilePatch)
      .eq('id', userId)

    if (profileError) {
      throw formatSupabaseError(profileError, 'Unable to update profile details.')
    }

    const { error: workerError } = await supabase
      .from('worker_profiles')
      .update({
        category_id: input.categoryId,
        trade_title: input.tradeTitle.trim(),
        skills: input.skills.map((s) => s.trim()).filter(Boolean),
        experience_years: Number(input.experienceYears),
        daily_rate_inr: Number(input.dailyRateInr),
        languages: input.languages.map((l) => l.trim()).filter(Boolean),
        bio: input.bio.trim(),
      })
      .eq('id', userId)

    if (workerError) {
      throw formatSupabaseError(workerError, 'Unable to update worker trade details.')
    }

    const updated = await loadAccountByUserId(userId)
    if (!updated || updated.role !== 'worker') {
      throw new Error('Updated worker profile could not be reloaded.')
    }
    return updated
  },

  async updateWorkerAvailability(
    userId: string,
    availability: WorkerAvailability
  ): Promise<DemoWorkerAccount> {
    const { error } = await supabase
      .from('worker_profiles')
      .update({ availability })
      .eq('id', userId)

    if (error) {
      throw formatSupabaseError(error, 'Unable to update availability.')
    }

    const updated = await loadAccountByUserId(userId)
    if (!updated || updated.role !== 'worker') {
      throw new Error('Updated worker profile could not be reloaded.')
    }
    return updated
  },

  async uploadPortfolioImage(
    userId: string,
    file: File,
    tag: 'before' | 'after'
  ): Promise<string> {
    return uploadPortfolioMediaToStorage(userId, file, tag)
  },

  async addWorkerPortfolioItem(
    userId: string,
    item: PortfolioHighlight
  ): Promise<DemoWorkerAccount> {
    const encodedSummary = encodePortfolioSummary(item.summary, {
      workCategory: item.workCategory,
      beforePhotoUrl: item.beforePhotoUrl,
      afterPhotoUrl: item.afterPhotoUrl,
      videoUrl: item.videoUrl,
    })

    const { error } = await supabase.from('portfolio_items').insert({
      worker_id: userId,
      title: item.title.trim(),
      location: item.location.trim(),
      duration: item.duration.trim(),
      summary: encodedSummary,
    })

    if (error) {
      throw formatSupabaseError(error, 'Unable to add portfolio sample.')
    }

    const updated = await loadAccountByUserId(userId)
    if (!updated || updated.role !== 'worker') {
      throw new Error('Updated worker profile could not be reloaded.')
    }
    return updated
  },

  async removeWorkerPortfolioItem(
    userId: string,
    itemIdOrIndex: string | number
  ): Promise<DemoWorkerAccount> {
    if (typeof itemIdOrIndex === 'string') {
      const { error } = await supabase
        .from('portfolio_items')
        .delete()
        .eq('id', itemIdOrIndex)
        .eq('worker_id', userId)

      if (error) {
        throw formatSupabaseError(error, 'Unable to remove portfolio sample.')
      }
    }

    const updated = await loadAccountByUserId(userId)
    if (!updated || updated.role !== 'worker') {
      throw new Error('Updated worker profile could not be reloaded.')
    }
    return updated
  },

  async updateCustomerProfile(
    userId: string,
    input: CustomerProfileUpdateInput
  ): Promise<DemoCustomerAccount> {
    const normalizedMobile = normalizeIndianMobile(input.mobile)

    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        full_name: input.fullName.trim(),
        city: input.city.trim(),
        locality: input.locality.trim(),
      })
      .eq('id', userId)

    if (profileError) {
      throw formatSupabaseError(profileError, 'Unable to update customer profile.')
    }

    const { error: contactError } = await supabase
      .from('user_contacts')
      .update({ mobile: normalizedMobile })
      .eq('user_id', userId)

    if (contactError) {
      throw formatSupabaseError(contactError, 'Unable to update mobile number.')
    }

    const updated = await loadAccountByUserId(userId)
    if (!updated || updated.role !== 'customer') {
      throw new Error('Updated customer profile could not be reloaded.')
    }
    return updated
  },

  async toggleSavedWorker(
    userId: string,
    workerId: string
  ): Promise<DemoCustomerAccount> {
    if (!UUID_REGEX.test(workerId)) {
      throw new Error('Sample landing showcase profiles cannot be saved to the database.')
    }

    const { data: existing, error: fetchError } = await supabase
      .from('saved_workers')
      .select('id')
      .eq('customer_id', userId)
      .eq('worker_id', workerId)
      .maybeSingle()

    if (fetchError) {
      throw formatSupabaseError(fetchError, 'Unable to check saved worker status.')
    }

    if (existing) {
      const { error: deleteError } = await supabase
        .from('saved_workers')
        .delete()
        .eq('id', existing.id)
        .eq('customer_id', userId)

      if (deleteError) {
        throw formatSupabaseError(deleteError, 'Unable to remove saved worker.')
      }
    } else {
      const { error: insertError } = await supabase
        .from('saved_workers')
        .insert({ customer_id: userId, worker_id: workerId })

      if (insertError) {
        throw formatSupabaseError(insertError, 'Unable to save worker.')
      }
    }

    const updated = await loadAccountByUserId(userId)
    if (!updated || updated.role !== 'customer') {
      throw new Error('Updated customer account could not be reloaded.')
    }
    return updated
  },

  async fetchPublicWorkers(): Promise<WorkerProfile[]> {
    const { data: rows, error } = await supabase
      .from('worker_profiles')
      .select(
        `
        id,
        kaam_id,
        category_id,
        trade_title,
        skills,
        languages,
        experience_years,
        daily_rate_inr,
        bio,
        availability,
        created_at,
        profiles!inner (
          id,
          full_name,
          city,
          locality,
          state,
          avatar_url
        ),
        portfolio_items (
          id,
          title,
          location,
          duration,
          summary,
          created_at
        ),
        reviews (
          id,
          rating
        )
      `
      )
      .order('created_at', { ascending: false })

    if (error) {
      throw formatSupabaseError(error, 'Failed to fetch worker directory.')
    }

    return (rows ?? []).map((row) => {
      const profileData = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
      const fullName = profileData?.full_name ?? 'KAAM-SETU Worker'
      const reviewsList = Array.isArray(row.reviews) ? row.reviews : []
      const reviewCount = reviewsList.length
      const avgRating =
        reviewCount > 0
          ? Number(
              (
                reviewsList.reduce((sum, r) => sum + Number(r.rating), 0) / reviewCount
              ).toFixed(1)
            )
          : 0

      const portfolioSamples = Array.isArray(row.portfolio_items)
        ? row.portfolio_items.map((p) =>
            decodePortfolioItem({
              id: p.id,
              title: p.title,
              location: p.location,
              duration: p.duration,
              summary: p.summary,
              createdAt: p.created_at,
            })
          )
        : []

      const latest = portfolioSamples[0]

      return {
        id: row.id,
        kaamId: row.kaam_id,
        name: fullName,
        initials: buildInitials(fullName),
        avatarGradient: pickGradient(row.id),
        categoryId: row.category_id as WorkerCategoryExcludeAll,
        tradeTitle: row.trade_title,
        city: profileData?.city ?? '',
        locality: profileData?.locality ?? '',
        state: profileData?.state ?? 'India',
        photoDataUrl: profileData?.avatar_url ?? undefined,
        experienceYears: row.experience_years,
        rating: avgRating,
        reviewCount,
        dailyRateInr: row.daily_rate_inr,
        availability: row.availability as WorkerAvailability,
        languages: row.languages ?? [],
        skills: row.skills ?? [],
        bio:
          row.bio?.trim() ||
          `${row.trade_title} serving ${profileData?.locality ?? ''}, ${profileData?.city ?? ''}.`,
        recentHighlight: latest
          ? `${latest.title} (${latest.location})`
          : 'Verified registered worker on KAAM-SETU.',
        verifiedSkillBadge: 'Registered KAAM-ID',
        portfolioSamples,
        isLiveSupabase: true,
      }
    })
  },

  async fetchPublicWorkerById(workerId: string): Promise<WorkerProfile | null> {
    const sampleMatch = SAMPLE_WORKERS.find((w) => w.id === workerId)
    if (sampleMatch) {
      return { ...sampleMatch, isLiveSupabase: false }
    }

    if (!UUID_REGEX.test(workerId)) {
      return null
    }

    const { data: row, error } = await supabase
      .from('worker_profiles')
      .select(
        `
        id,
        kaam_id,
        category_id,
        trade_title,
        skills,
        languages,
        experience_years,
        daily_rate_inr,
        bio,
        availability,
        profiles!inner (
          id,
          full_name,
          city,
          locality,
          state,
          avatar_url
        ),
        portfolio_items (
          id,
          title,
          location,
          duration,
          summary,
          created_at
        ),
        reviews (
          id,
          worker_id,
          customer_id,
          job_id,
          rating,
          comment,
          created_at,
          updated_at,
          profiles!reviews_customer_id_fkey (
            full_name
          )
        )
      `
      )
      .eq('id', workerId)
      .maybeSingle()

    if (error) {
      throw formatSupabaseError(error, 'Failed to load worker profile.')
    }
    if (!row) {
      return null
    }

    const profileData = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
    const fullName = profileData?.full_name ?? 'KAAM-SETU Worker'
    const rawReviews = Array.isArray(row.reviews) ? row.reviews : []
    const mappedReviews: WorkerReview[] = rawReviews
      .map((rev) => {
        const customerProfile = Array.isArray(rev.profiles)
          ? rev.profiles[0]
          : rev.profiles
        return {
          id: rev.id,
          workerId: rev.worker_id,
          customerId: rev.customer_id,
          customerName: customerProfile?.full_name ?? 'Verified Customer',
          jobId: rev.job_id,
          rating: rev.rating,
          comment: rev.comment,
          createdAt: rev.created_at,
          updatedAt: rev.updated_at,
        }
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

    const reviewCount = mappedReviews.length
    const avgRating =
      reviewCount > 0
        ? Number(
            (
              mappedReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
            ).toFixed(1)
          )
        : 0

    const portfolioSamples = Array.isArray(row.portfolio_items)
      ? row.portfolio_items
          .map((p) =>
            decodePortfolioItem({
              id: p.id,
              title: p.title,
              location: p.location,
              duration: p.duration,
              summary: p.summary,
              createdAt: p.created_at,
            })
          )
          .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
      : []

    return {
      id: row.id,
      kaamId: row.kaam_id,
      name: fullName,
      initials: buildInitials(fullName),
      avatarGradient: pickGradient(row.id),
      categoryId: row.category_id as WorkerCategoryExcludeAll,
      tradeTitle: row.trade_title,
      city: profileData?.city ?? '',
      locality: profileData?.locality ?? '',
      state: profileData?.state ?? 'India',
      photoDataUrl: profileData?.avatar_url ?? undefined,
      experienceYears: row.experience_years,
      rating: avgRating,
      reviewCount,
      dailyRateInr: row.daily_rate_inr,
      availability: row.availability as WorkerAvailability,
      languages: row.languages ?? [],
      skills: row.skills ?? [],
      bio:
        row.bio?.trim() ||
        `${row.trade_title} serving ${profileData?.locality ?? ''}, ${profileData?.city ?? ''}.`,
      recentHighlight: portfolioSamples[0]
        ? `${portfolioSamples[0].title} (${portfolioSamples[0].location})`
        : 'Registered KAAM-SETU worker profile.',
      verifiedSkillBadge: 'Registered KAAM-ID',
      portfolioSamples,
      reviews: mappedReviews,
      isLiveSupabase: true,
    }
  },

  async upsertWorkerReview(customerId: string, input: CreateReviewInput): Promise<void> {
    const { error } = await supabase.from('reviews').upsert(
      {
        worker_id: input.workerId,
        customer_id: customerId,
        job_id: input.jobId ?? null,
        rating: input.rating,
        comment: input.comment.trim(),
      },
      { onConflict: 'worker_id,customer_id' }
    )

    if (error) {
      throw formatSupabaseError(error, 'Unable to submit review.')
    }
  },

  async fetchOpenJobs(): Promise<JobRecord[]> {
    const { data, error } = await supabase
      .from('jobs')
      .select(
        `
        *,
        profiles!jobs_customer_id_fkey (
          full_name
        )
      `
      )
      .eq('status', 'open')
      .order('created_at', { ascending: false })

    if (error) {
      throw formatSupabaseError(error, 'Unable to load open jobs.')
    }

    return (data ?? []).map((row) => {
      const cust = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
      return {
        id: row.id,
        customerId: row.customer_id,
        customerName: cust?.full_name ?? 'Customer',
        title: row.title,
        categoryId: row.category_id as WorkerCategoryExcludeAll,
        description: row.description,
        city: row.city,
        locality: row.locality,
        budgetInr: row.budget_inr,
        budgetType: row.budget_type as JobBudgetType,
        durationLabel: row.duration_label,
        preferredStartDate: row.preferred_start_date,
        requiredSkills: row.required_skills ?? [],
        status: row.status as JobStatus,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }
    })
  },

  async createJob(customerId: string, input: CreateJobInput): Promise<JobRecord> {
    const { data, error } = await supabase
      .from('jobs')
      .insert({
        customer_id: customerId,
        title: input.title.trim(),
        category_id: input.categoryId,
        description: input.description.trim(),
        city: input.city.trim(),
        locality: input.locality.trim(),
        budget_inr: Number(input.budgetInr),
        budget_type: input.budgetType,
        duration_label: input.durationLabel.trim(),
        preferred_start_date: input.preferredStartDate.trim() || null,
        required_skills: input.requiredSkills.map((s) => s.trim()).filter(Boolean),
        status: 'open',
      })
      .select('*')
      .single()

    if (error) {
      throw formatSupabaseError(error, 'Unable to create job posting.')
    }

    return {
      id: data.id,
      customerId: data.customer_id,
      customerName: 'You',
      title: data.title,
      categoryId: data.category_id as WorkerCategoryExcludeAll,
      description: data.description,
      city: data.city,
      locality: data.locality,
      budgetInr: data.budget_inr,
      budgetType: data.budget_type as JobBudgetType,
      durationLabel: data.duration_label,
      preferredStartDate: data.preferred_start_date,
      requiredSkills: data.required_skills ?? [],
      status: data.status as JobStatus,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      applicationCount: 0,
    }
  },

  async updateJobStatus(
    customerId: string,
    jobId: string,
    status: JobStatus
  ): Promise<void> {
    const { data, error } = await supabase
      .from('jobs')
      .update({ status })
      .eq('id', jobId)
      .eq('customer_id', customerId)
      .select('id')
      .maybeSingle()

    if (error) {
      throw formatSupabaseError(error, 'Unable to update job status.')
    }
    if (!data) {
      throw new Error('Job posting not found or you do not have permission to update it.')
    }
  },

  async deleteJob(customerId: string, jobId: string): Promise<void> {
    const { data, error } = await supabase
      .from('jobs')
      .delete()
      .eq('id', jobId)
      .eq('customer_id', customerId)
      .select('id')
      .maybeSingle()

    if (error) {
      throw formatSupabaseError(error, 'Unable to delete job.')
    }
    if (!data) {
      throw new Error('Job posting not found or you do not have permission to delete it.')
    }
  },

  async fetchCustomerJobsAndApplications(customerId: string): Promise<{
    jobs: JobRecord[]
    applicationsByJob: Record<string, JobApplicationRecord[]>
  }> {
    const { data: jobRows, error: jobError } = await supabase
      .from('jobs')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })

    if (jobError) {
      throw formatSupabaseError(jobError, 'Unable to load your posted jobs.')
    }

    const jobsList = jobRows ?? []
    const jobIds = jobsList.map((j) => j.id)
    const applicationsByJob: Record<string, JobApplicationRecord[]> = {}

    if (jobIds.length > 0) {
      const { data: appRows, error: appError } = await supabase
        .from('job_applications')
        .select(
          `
          *,
          worker_profiles!inner (
            id,
            kaam_id,
            category_id,
            trade_title,
            skills,
            languages,
            experience_years,
            daily_rate_inr,
            bio,
            availability,
            profiles!inner (
              id,
              full_name,
              city,
              locality,
              state,
              avatar_url
            )
          )
        `
        )
        .in('job_id', jobIds)
        .order('created_at', { ascending: false })

      if (appError) {
        throw formatSupabaseError(appError, 'Unable to load applicants for your jobs.')
      }

      const acceptedWorkerIds = Array.from(
        new Set(
          (appRows ?? [])
            .filter((a) => a.status === 'accepted')
            .map((a) => a.worker_id)
        )
      )

      const contactByWorkerId: Record<string, UnlockedContact> = {}
      if (acceptedWorkerIds.length > 0) {
        const { data: contacts, error: contactError } = await supabase
          .from('user_contacts')
          .select('user_id, email, mobile')
          .in('user_id', acceptedWorkerIds)

        if (contactError) {
          throw formatSupabaseError(contactError, 'Unable to load unlocked worker contact details.')
        }

        for (const c of contacts ?? []) {
          contactByWorkerId[c.user_id] = { email: c.email, mobile: c.mobile }
        }
      }

      for (const app of appRows ?? []) {
        const wp = Array.isArray(app.worker_profiles)
          ? app.worker_profiles[0]
          : app.worker_profiles
        const prof = wp && (Array.isArray(wp.profiles) ? wp.profiles[0] : wp.profiles)
        const workerName = prof?.full_name ?? 'Applicant Worker'

        const mappedWorker: WorkerProfile | undefined = wp
          ? {
              id: wp.id,
              kaamId: wp.kaam_id,
              name: workerName,
              initials: buildInitials(workerName),
              avatarGradient: pickGradient(wp.id),
              categoryId: wp.category_id as WorkerCategoryExcludeAll,
              tradeTitle: wp.trade_title,
              city: prof?.city ?? '',
              locality: prof?.locality ?? '',
              state: prof?.state ?? 'India',
              photoDataUrl: prof?.avatar_url ?? undefined,
              experienceYears: wp.experience_years,
              rating: 0,
              reviewCount: 0,
              dailyRateInr: wp.daily_rate_inr,
              availability: wp.availability as WorkerAvailability,
              languages: wp.languages ?? [],
              skills: wp.skills ?? [],
              bio: wp.bio ?? '',
              recentHighlight: '',
              verifiedSkillBadge: 'Registered KAAM-ID',
              portfolioSamples: [],
              isLiveSupabase: true,
            }
          : undefined

        const record: JobApplicationRecord = {
          id: app.id,
          jobId: app.job_id,
          workerId: app.worker_id,
          coverNote: app.cover_note,
          proposedRateInr: app.proposed_rate_inr,
          status: app.status as JobApplicationStatus,
          customerNote: app.customer_note,
          createdAt: app.created_at,
          updatedAt: app.updated_at,
          worker: mappedWorker,
          unlockedContact:
            app.status === 'accepted' ? (contactByWorkerId[app.worker_id] ?? null) : null,
        }

        if (!applicationsByJob[app.job_id]) {
          applicationsByJob[app.job_id] = []
        }
        applicationsByJob[app.job_id].push(record)
      }
    }

    const mappedJobs: JobRecord[] = jobsList.map((row) => ({
      id: row.id,
      customerId: row.customer_id,
      customerName: 'You',
      title: row.title,
      categoryId: row.category_id as WorkerCategoryExcludeAll,
      description: row.description,
      city: row.city,
      locality: row.locality,
      budgetInr: row.budget_inr,
      budgetType: row.budget_type as JobBudgetType,
      durationLabel: row.duration_label,
      preferredStartDate: row.preferred_start_date,
      requiredSkills: row.required_skills ?? [],
      status: row.status as JobStatus,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      applicationCount: (applicationsByJob[row.id] ?? []).length,
    }))

    return { jobs: mappedJobs, applicationsByJob }
  },

  async fetchWorkerApplications(workerId: string): Promise<JobApplicationRecord[]> {
    const { data: rows, error } = await supabase
      .from('job_applications')
      .select(
        `
        *,
        jobs!inner (
          *,
          profiles!jobs_customer_id_fkey (
            full_name
          )
        )
      `
      )
      .eq('worker_id', workerId)
      .order('created_at', { ascending: false })

    if (error) {
      throw formatSupabaseError(error, 'Unable to load your job applications.')
    }

    const acceptedCustomerIds = Array.from(
      new Set(
        (rows ?? [])
          .filter((r) => r.status === 'accepted')
          .map((r) => {
            const jobObj = Array.isArray(r.jobs) ? r.jobs[0] : r.jobs
            return jobObj?.customer_id
          })
          .filter((id): id is string => Boolean(id))
      )
    )

    const contactByCustomerId: Record<string, UnlockedContact> = {}
    if (acceptedCustomerIds.length > 0) {
      const { data: contacts, error: contactError } = await supabase
        .from('user_contacts')
        .select('user_id, email, mobile')
        .in('user_id', acceptedCustomerIds)

      if (contactError) {
        throw formatSupabaseError(contactError, 'Unable to load unlocked customer contact details.')
      }

      for (const c of contacts ?? []) {
        contactByCustomerId[c.user_id] = { email: c.email, mobile: c.mobile }
      }
    }

    return (rows ?? []).map((row) => {
      const jobRow = Array.isArray(row.jobs) ? row.jobs[0] : row.jobs
      const customerProfile =
        jobRow &&
        (Array.isArray(jobRow.profiles) ? jobRow.profiles[0] : jobRow.profiles)

      const mappedJob: JobRecord | undefined = jobRow
        ? {
            id: jobRow.id,
            customerId: jobRow.customer_id,
            customerName: customerProfile?.full_name ?? 'Customer',
            title: jobRow.title,
            categoryId: jobRow.category_id as WorkerCategoryExcludeAll,
            description: jobRow.description,
            city: jobRow.city,
            locality: jobRow.locality,
            budgetInr: jobRow.budget_inr,
            budgetType: jobRow.budget_type as JobBudgetType,
            durationLabel: jobRow.duration_label,
            preferredStartDate: jobRow.preferred_start_date,
            requiredSkills: jobRow.required_skills ?? [],
            status: jobRow.status as JobStatus,
            createdAt: jobRow.created_at,
            updatedAt: jobRow.updated_at,
          }
        : undefined

      return {
        id: row.id,
        jobId: row.job_id,
        workerId: row.worker_id,
        coverNote: row.cover_note,
        proposedRateInr: row.proposed_rate_inr,
        status: row.status as JobApplicationStatus,
        customerNote: row.customer_note,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        job: mappedJob,
        unlockedContact:
          row.status === 'accepted' && mappedJob
            ? (contactByCustomerId[mappedJob.customerId] ?? null)
            : null,
      }
    })
  },

  async applyToJob(
    workerId: string,
    input: CreateApplicationInput
  ): Promise<JobApplicationRecord> {
    const { data, error } = await supabase
      .from('job_applications')
      .insert({
        job_id: input.jobId,
        worker_id: workerId,
        cover_note: input.coverNote.trim(),
        proposed_rate_inr: Number(input.proposedRateInr),
        status: 'pending',
      })
      .select('*')
      .single()

    if (error) {
      throw formatSupabaseError(error, 'Unable to submit job application.')
    }

    return {
      id: data.id,
      jobId: data.job_id,
      workerId: data.worker_id,
      coverNote: data.cover_note,
      proposedRateInr: data.proposed_rate_inr,
      status: data.status as JobApplicationStatus,
      customerNote: data.customer_note,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    }
  },

  async withdrawApplication(workerId: string, applicationId: string): Promise<void> {
    const { data, error } = await supabase
      .from('job_applications')
      .update({ status: 'withdrawn' })
      .eq('id', applicationId)
      .eq('worker_id', workerId)
      .select('id')
      .maybeSingle()

    if (error) {
      throw formatSupabaseError(error, 'Unable to withdraw application.')
    }
    if (!data) {
      throw new Error('Application not found or cannot be withdrawn.')
    }
  },

  async manageApplication(
    applicationId: string,
    status: Exclude<JobApplicationStatus, 'withdrawn'>,
    customerNote: string
  ): Promise<void> {
    const { data, error } = await supabase
      .from('job_applications')
      .update({
        status,
        customer_note: customerNote.trim(),
      })
      .eq('id', applicationId)
      .select('id')
      .maybeSingle()

    if (error) {
      throw formatSupabaseError(error, 'Unable to update application status.')
    }
    if (!data) {
      throw new Error('Application not found or you do not have permission to manage it.')
    }
  },
}
