import { SAMPLE_WORKERS, WORKER_CATEGORIES } from '../data/sampleLandingData'
import type {
  AuthRegistrationResult,
  CustomerProfileUpdateInput,
  CustomerRegistrationInput,
  DemoCustomerAccount,
  DemoSession,
  DemoUser,
  DemoWorkerAccount,
  LoginInput,
  PortfolioHighlight,
  WorkerAvailability,
  WorkerProfile,
  WorkerProfileUpdateInput,
  WorkerRegistrationInput,
} from '../types'
import { normalizeIndianMobile } from '../utils/validation'
import type { AuthService } from './authService'

const STORAGE_KEYS = {
  users: 'kaam_setu_demo_users_v1',
  credentials: 'kaam_setu_demo_verifiers_v1',
  session: 'kaam_setu_demo_session_v1',
} as const

/**
 * DEMO-ONLY credential verifier record.
 * Passwords are never stored in plain text in localStorage.
 * Replaced by Supabase Auth in a future milestone.
 */
interface DemoVerifierRecord {
  userId: string
  demoSalt: string
  demoSha256Verifier: string
}

const AVATAR_GRADIENTS = [
  'from-orange-500 via-rose-500 to-pink-600',
  'from-amber-500 via-orange-500 to-rose-600',
  'from-rose-500 via-pink-500 to-orange-500',
  'from-orange-400 via-rose-500 to-fuchsia-600',
]

function readJsonFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJsonToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error(
      'Unable to save demo data in browser storage. Please clear site storage or use a smaller profile photo.'
    )
  }
}

function createRandomHex(byteCount = 12): string {
  const bytes = new Uint8Array(byteCount)
  if (typeof window.crypto?.getRandomValues === 'function') {
    window.crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < byteCount; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256)
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Generates a salted SHA-256 hex digest using Web Crypto API for demo-only verification.
 */
async function deriveDemoVerifier(password: string, salt: string): Promise<string> {
  const payload = `${salt}::kaam_setu_demo::${password}`
  if (typeof window.crypto?.subtle?.digest === 'function') {
    const encoded = new TextEncoder().encode(payload)
    const digest = await window.crypto.subtle.digest('SHA-256', encoded)
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  }

  // Deterministic non-plaintext fallback only if SubtleCrypto is unavailable in environment.
  let h1 = 0x811c9dc5
  let h2 = 0x9e3779b9
  for (let i = 0; i < payload.length; i += 1) {
    const code = payload.charCodeAt(i)
    h1 = Math.imul(h1 ^ code, 0x01000193)
    h2 = Math.imul(h2 ^ code, 0x85ebca6b)
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`
}

function buildInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'KS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function generateKaamId(city: string): string {
  const cityCode =
    city
      .trim()
      .replace(/[^a-zA-Z]/g, '')
      .slice(0, 2)
      .toUpperCase() || 'IN'
  const randomDigits = Math.floor(1000 + Math.random() * 9000)
  return `KS-${cityCode}-${randomDigits}`
}

function getDefaultCategoryRate(categoryId: DemoWorkerAccount['categoryId']): number {
  const defaults: Record<DemoWorkerAccount['categoryId'], number> = {
    electrical: 900,
    masonry: 1050,
    plumbing: 850,
    carpentry: 1100,
    painting: 800,
    'hvac-solar': 950,
    welding: 950,
    flooring: 1000,
  }
  return defaults[categoryId]
}

function mapDemoWorkerToPublicProfile(worker: DemoWorkerAccount, index: number): WorkerProfile {
  const category = WORKER_CATEGORIES.find((c) => c.id === worker.categoryId)
  const latestSample = worker.portfolioSamples[0]

  return {
    id: worker.id,
    kaamId: worker.kaamId,
    name: worker.fullName,
    initials: buildInitials(worker.fullName),
    avatarGradient: AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length],
    categoryId: worker.categoryId,
    tradeTitle: worker.tradeTitle || category?.name || 'Skilled Tradesperson',
    city: worker.city,
    state: worker.state || 'India',
    locality: worker.locality,
    photoDataUrl: worker.photoDataUrl,
    experienceYears: worker.experienceYears,
    rating: 5.0,
    reviewCount: 0,
    dailyRateInr: worker.dailyRateInr,
    availability: worker.availability,
    languages: worker.languages,
    skills: worker.skills,
    bio:
      worker.bio.trim() ||
      `${worker.tradeTitle} serving ${worker.locality}, ${worker.city} with ${worker.experienceYears} years of hands-on experience.`,
    recentHighlight: latestSample
      ? `${latestSample.title} (${latestSample.location})`
      : 'Newly registered demo worker profile on KAAM-SETU.',
    verifiedSkillBadge: 'Demo Registered · Milestone 2',
    portfolioSamples: worker.portfolioSamples,
    isDemoRegistered: true,
  }
}

function readAllUsers(): DemoUser[] {
  return readJsonFromStorage<DemoUser[]>(STORAGE_KEYS.users, [])
}

function saveAllUsers(users: DemoUser[]): void {
  writeJsonToStorage(STORAGE_KEYS.users, users)
}

function readAllVerifiers(): DemoVerifierRecord[] {
  return readJsonFromStorage<DemoVerifierRecord[]>(STORAGE_KEYS.credentials, [])
}

function saveAllVerifiers(records: DemoVerifierRecord[]): void {
  writeJsonToStorage(STORAGE_KEYS.credentials, records)
}

function readSession(): DemoSession | null {
  return readJsonFromStorage<DemoSession | null>(STORAGE_KEYS.session, null)
}

function saveSession(session: DemoSession | null): void {
  if (!session) {
    window.localStorage.removeItem(STORAGE_KEYS.session)
    return
  }
  writeJsonToStorage(STORAGE_KEYS.session, session)
}

function assertUniqueAccount(email: string, mobile: string): void {
  const normalizedEmail = email.trim().toLowerCase()
  const normalizedMobile = normalizeIndianMobile(mobile)
  const users = readAllUsers()

  const duplicateEmail = users.some((user) => user.email === normalizedEmail)
  if (duplicateEmail) {
    throw new Error('An account with this email address already exists in demo storage.')
  }

  const duplicateMobile = users.some((user) => user.mobile === normalizedMobile)
  if (duplicateMobile) {
    throw new Error('An account with this mobile number already exists in demo storage.')
  }
}

export const demoAuthService: AuthService = {
  async getSessionAndUser() {
    const session = readSession()
    if (!session) {
      return { session: null, user: null }
    }
    const users = readAllUsers()
    const matchedUser = users.find((u) => u.id === session.userId) ?? null
    if (!matchedUser) {
      saveSession(null)
      return { session: null, user: null }
    }
    return { session, user: matchedUser }
  },

  async registerWorker(input: WorkerRegistrationInput): Promise<AuthRegistrationResult> {
    assertUniqueAccount(input.email, input.mobile)

    const now = new Date().toISOString()
    const userId = `demo-worker-${createRandomHex(6)}`
    const normalizedEmail = input.email.trim().toLowerCase()
    const normalizedMobile = normalizeIndianMobile(input.mobile)
    const demoSalt = createRandomHex(12)
    const demoSha256Verifier = await deriveDemoVerifier(input.password, demoSalt)

    const newWorker: DemoWorkerAccount = {
      id: userId,
      role: 'worker',
      fullName: input.fullName.trim(),
      mobile: normalizedMobile,
      email: normalizedEmail,
      kaamId: generateKaamId(input.city),
      categoryId: input.categoryId,
      tradeTitle: input.tradeTitle.trim(),
      skills: input.skills.map((s) => s.trim()).filter(Boolean),
      experienceYears: Number(input.experienceYears),
      dailyRateInr: getDefaultCategoryRate(input.categoryId),
      city: input.city.trim(),
      locality: input.locality.trim(),
      state: 'India',
      languages: input.languages.map((l) => l.trim()).filter(Boolean),
      bio: '',
      availability: 'Available This Week',
      photoDataUrl: input.photoDataUrl,
      portfolioSamples: [],
      createdAt: now,
      updatedAt: now,
    }

    const users = readAllUsers()
    const verifiers = readAllVerifiers()
    saveAllUsers([...users, newWorker])
    saveAllVerifiers([...verifiers, { userId, demoSalt, demoSha256Verifier }])
    saveSession({
      userId,
      role: 'worker',
      issuedAt: now,
      provider: 'demo-localstorage',
    })

    return { user: newWorker, needsEmailConfirmation: false }
  },

  async registerCustomer(input: CustomerRegistrationInput): Promise<AuthRegistrationResult> {
    assertUniqueAccount(input.email, input.mobile)

    const now = new Date().toISOString()
    const userId = `demo-customer-${createRandomHex(6)}`
    const normalizedEmail = input.email.trim().toLowerCase()
    const normalizedMobile = normalizeIndianMobile(input.mobile)
    const demoSalt = createRandomHex(12)
    const demoSha256Verifier = await deriveDemoVerifier(input.password, demoSalt)

    const newCustomer: DemoCustomerAccount = {
      id: userId,
      role: 'customer',
      fullName: input.fullName.trim(),
      mobile: normalizedMobile,
      email: normalizedEmail,
      city: input.city.trim(),
      locality: input.locality.trim(),
      savedWorkerIds: [],
      createdAt: now,
      updatedAt: now,
    }

    const users = readAllUsers()
    const verifiers = readAllVerifiers()
    saveAllUsers([...users, newCustomer])
    saveAllVerifiers([...verifiers, { userId, demoSalt, demoSha256Verifier }])
    saveSession({
      userId,
      role: 'customer',
      issuedAt: now,
      provider: 'demo-localstorage',
    })

    return { user: newCustomer, needsEmailConfirmation: false }
  },

  async login(input: LoginInput) {
    const trimmed = input.email.trim()
    const users = readAllUsers()
    const normalizedIdentifier = trimmed.toLowerCase()

    const user = users.find((u) => u.email === normalizedIdentifier)

    if (!user) {
      throw new Error('No demo account matches that email address. Please register first.')
    }

    const verifiers = readAllVerifiers()
    const record = verifiers.find((v) => v.userId === user.id)
    if (!record) {
      throw new Error('Demo account credentials could not be verified.')
    }

    const candidateVerifier = await deriveDemoVerifier(input.password, record.demoSalt)
    if (candidateVerifier !== record.demoSha256Verifier) {
      throw new Error('Incorrect password. Please try again.')
    }

    const session: DemoSession = {
      userId: user.id,
      role: user.role,
      issuedAt: new Date().toISOString(),
      provider: 'demo-localstorage',
    }
    saveSession(session)

    return { session, user }
  },

  async logout() {
    saveSession(null)
  },

  async updateWorkerProfile(userId: string, input: WorkerProfileUpdateInput) {
    const users = readAllUsers()
    const idx = users.findIndex((u) => u.id === userId && u.role === 'worker')
    if (idx === -1) {
      throw new Error('Worker account not found.')
    }

    const existing = users[idx] as DemoWorkerAccount
    const updated: DemoWorkerAccount = {
      ...existing,
      fullName: input.fullName.trim(),
      categoryId: input.categoryId,
      tradeTitle: input.tradeTitle.trim(),
      skills: input.skills.map((s) => s.trim()).filter(Boolean),
      experienceYears: Number(input.experienceYears),
      dailyRateInr: Number(input.dailyRateInr),
      city: input.city.trim(),
      locality: input.locality.trim(),
      languages: input.languages.map((l) => l.trim()).filter(Boolean),
      bio: input.bio.trim(),
      photoDataUrl: input.photoDataUrl,
      updatedAt: new Date().toISOString(),
    }

    const nextUsers = [...users]
    nextUsers[idx] = updated
    saveAllUsers(nextUsers)
    return updated
  },

  async updateWorkerAvailability(userId: string, availability: WorkerAvailability) {
    const users = readAllUsers()
    const idx = users.findIndex((u) => u.id === userId && u.role === 'worker')
    if (idx === -1) {
      throw new Error('Worker account not found.')
    }

    const existing = users[idx] as DemoWorkerAccount
    const updated: DemoWorkerAccount = {
      ...existing,
      availability,
      updatedAt: new Date().toISOString(),
    }

    const nextUsers = [...users]
    nextUsers[idx] = updated
    saveAllUsers(nextUsers)
    return updated
  },

  async addWorkerPortfolioItem(userId: string, item: PortfolioHighlight) {
    const users = readAllUsers()
    const idx = users.findIndex((u) => u.id === userId && u.role === 'worker')
    if (idx === -1) {
      throw new Error('Worker account not found.')
    }

    const existing = users[idx] as DemoWorkerAccount
    const cleanItem: PortfolioHighlight = {
      title: item.title.trim(),
      location: item.location.trim(),
      duration: item.duration.trim(),
      summary: item.summary.trim(),
    }

    const updated: DemoWorkerAccount = {
      ...existing,
      portfolioSamples: [cleanItem, ...existing.portfolioSamples],
      updatedAt: new Date().toISOString(),
    }

    const nextUsers = [...users]
    nextUsers[idx] = updated
    saveAllUsers(nextUsers)
    return updated
  },

  async removeWorkerPortfolioItem(userId: string, itemIdOrIndex: string | number) {
    const users = readAllUsers()
    const idx = users.findIndex((u) => u.id === userId && u.role === 'worker')
    if (idx === -1) {
      throw new Error('Worker account not found.')
    }

    const existing = users[idx] as DemoWorkerAccount
    const updated: DemoWorkerAccount = {
      ...existing,
      portfolioSamples: existing.portfolioSamples.filter((item, itemIdx) =>
        typeof itemIdOrIndex === 'string'
          ? item.id !== itemIdOrIndex
          : itemIdx !== itemIdOrIndex
      ),
      updatedAt: new Date().toISOString(),
    }

    const nextUsers = [...users]
    nextUsers[idx] = updated
    saveAllUsers(nextUsers)
    return updated
  },

  async updateCustomerProfile(userId: string, input: CustomerProfileUpdateInput) {
    const users = readAllUsers()
    const idx = users.findIndex((u) => u.id === userId && u.role === 'customer')
    if (idx === -1) {
      throw new Error('Customer account not found.')
    }

    const existing = users[idx] as DemoCustomerAccount
    const normalizedMobile = normalizeIndianMobile(input.mobile)
    const duplicateMobile = users.some(
      (u) => u.id !== userId && u.mobile === normalizedMobile
    )
    if (duplicateMobile) {
      throw new Error('Another demo account is already using this mobile number.')
    }

    const updated: DemoCustomerAccount = {
      ...existing,
      fullName: input.fullName.trim(),
      mobile: normalizedMobile,
      city: input.city.trim(),
      locality: input.locality.trim(),
      updatedAt: new Date().toISOString(),
    }

    const nextUsers = [...users]
    nextUsers[idx] = updated
    saveAllUsers(nextUsers)
    return updated
  },

  async toggleSavedWorker(userId: string, workerId: string) {
    const users = readAllUsers()
    const idx = users.findIndex((u) => u.id === userId && u.role === 'customer')
    if (idx === -1) {
      throw new Error('Customer account not found.')
    }

    const existing = users[idx] as DemoCustomerAccount
    const exists = existing.savedWorkerIds.includes(workerId)
    const nextSaved = exists
      ? existing.savedWorkerIds.filter((id) => id !== workerId)
      : [workerId, ...existing.savedWorkerIds]

    const updated: DemoCustomerAccount = {
      ...existing,
      savedWorkerIds: nextSaved,
      updatedAt: new Date().toISOString(),
    }

    const nextUsers = [...users]
    nextUsers[idx] = updated
    saveAllUsers(nextUsers)
    return updated
  },

  async fetchPublicWorkers(): Promise<WorkerProfile[]> {
    const demoWorkers = readAllUsers()
      .filter((u): u is DemoWorkerAccount => u.role === 'worker')
      .map((worker, idx) => mapDemoWorkerToPublicProfile(worker, idx))

    return [...demoWorkers.reverse(), ...SAMPLE_WORKERS]
  },

  async fetchPublicWorkerById(workerId: string): Promise<WorkerProfile | null> {
    const workers = await this.fetchPublicWorkers()
    return workers.find((w) => w.id === workerId) ?? null
  },
}
