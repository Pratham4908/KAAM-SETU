export type TradeCategoryId =
  | 'all'
  | 'electrical'
  | 'plumbing'
  | 'masonry'
  | 'carpentry'
  | 'painting'
  | 'hvac-solar'
  | 'welding'
  | 'flooring'

export type TradeIconKey =
  | 'zap'
  | 'droplets'
  | 'bricks'
  | 'hammer'
  | 'paintbrush'
  | 'sun'
  | 'flame'
  | 'grid'

export type WorkerAvailability =
  | 'Available This Week'
  | 'Available Next Monday'
  | 'Booked Until Friday'

export interface WorkerCategory {
  id: Exclude<TradeCategoryId, 'all'>
  name: string
  regionalLabel: string
  description: string
  icon: TradeIconKey
  popularSkills: string[]
  typicalRateRange: string
  accentFrom: string
  accentTo: string
}

export type AppLocale = 'en' | 'hi' | 'mr'

export type PreferredWorkType =
  | 'Daily Wage'
  | 'Contract / Project'
  | 'Full-Time Site'
  | 'Emergency / On-Call'

export interface PortfolioHighlight {
  id?: string
  title: string
  location: string
  duration: string
  summary: string
  workCategory?: string
  beforePhotoUrl?: string
  afterPhotoUrl?: string
  videoUrl?: string
  createdAt?: string
}

export interface WorkerReview {
  id: string
  workerId: string
  customerId: string
  customerName: string
  jobId: string | null
  rating: number
  comment: string
  createdAt: string
  updatedAt: string
}

export interface WorkerProfile {
  id: string
  kaamId: string
  name: string
  initials: string
  avatarGradient: string
  categoryId: Exclude<TradeCategoryId, 'all'>
  tradeTitle: string
  city: string
  state: string
  locality?: string
  photoDataUrl?: string
  experienceYears: number
  rating: number
  reviewCount: number
  dailyRateInr: number
  availability: WorkerAvailability
  preferredWorkType?: PreferredWorkType
  languages: string[]
  skills: string[]
  bio: string
  recentHighlight: string
  verifiedSkillBadge: string
  portfolioSamples: PortfolioHighlight[]
  reviews?: WorkerReview[]
  isDemoRegistered?: boolean
  isLiveSupabase?: boolean
}

export type JourneyRole = 'worker' | 'customer'

export interface JourneyStep {
  stepNumber: string
  title: string
  hindiSubtitle: string
  description: string
  outcomeBadge: string
}

export interface EcosystemHighlight {
  label: string
  value: string
  detail: string
}

export interface MilestonePreviewMeta {
  slug: string
  badge: string
  title: string
  subtitle: string
  description: string
  plannedFeatures: string[]
  primaryCtaLabel: string
  primaryCtaTo: string
}

export type AsyncViewState = 'ready' | 'loading' | 'error'

export type UserRole = 'worker' | 'customer'

export interface DemoWorkerAccount {
  id: string
  role: 'worker'
  fullName: string
  mobile: string
  email: string
  kaamId: string
  categoryId: Exclude<TradeCategoryId, 'all'>
  tradeTitle: string
  skills: string[]
  experienceYears: number
  dailyRateInr: number
  city: string
  locality: string
  state: string
  languages: string[]
  bio: string
  availability: WorkerAvailability
  preferredWorkType?: PreferredWorkType
  photoDataUrl?: string
  portfolioSamples: PortfolioHighlight[]
  createdAt: string
  updatedAt: string
}

export interface DemoCustomerAccount {
  id: string
  role: 'customer'
  fullName: string
  mobile: string
  email: string
  city: string
  locality: string
  savedWorkerIds: string[]
  createdAt: string
  updatedAt: string
}

export type DemoUser = DemoWorkerAccount | DemoCustomerAccount

export interface AppSession {
  userId: string
  role: UserRole
  issuedAt: string
  provider: 'supabase' | 'demo-localstorage'
}

export type DemoSession = AppSession

export interface WorkerRegistrationInput {
  fullName: string
  mobile: string
  email: string
  password: string
  confirmPassword: string
  categoryId: Exclude<TradeCategoryId, 'all'>
  tradeTitle: string
  skills: string[]
  experienceYears: number
  city: string
  locality: string
  languages: string[]
  preferredWorkType?: PreferredWorkType
  photoDataUrl?: string
  photoFile?: File | null
}

export interface CustomerRegistrationInput {
  fullName: string
  mobile: string
  email: string
  password: string
  confirmPassword: string
  city: string
  locality: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface WorkerProfileUpdateInput {
  fullName: string
  categoryId: Exclude<TradeCategoryId, 'all'>
  tradeTitle: string
  skills: string[]
  experienceYears: number
  dailyRateInr: number
  city: string
  locality: string
  languages: string[]
  bio: string
  photoDataUrl?: string
  photoFile?: File | null
  removePhoto?: boolean
}

export interface CustomerProfileUpdateInput {
  fullName: string
  mobile: string
  city: string
  locality: string
}

export type JobStatus = 'open' | 'in_progress' | 'completed' | 'closed'
export type JobBudgetType = 'daily' | 'fixed'

export interface JobRecord {
  id: string
  customerId: string
  customerName: string
  title: string
  categoryId: Exclude<TradeCategoryId, 'all'>
  description: string
  city: string
  locality: string
  budgetInr: number
  budgetType: JobBudgetType
  durationLabel: string
  preferredStartDate: string | null
  requiredSkills: string[]
  status: JobStatus
  createdAt: string
  updatedAt: string
  applicationCount?: number
}

export interface CreateJobInput {
  title: string
  categoryId: Exclude<TradeCategoryId, 'all'>
  description: string
  city: string
  locality: string
  budgetInr: number
  budgetType: JobBudgetType
  durationLabel: string
  preferredStartDate: string
  requiredSkills: string[]
}

export type JobApplicationStatus =
  | 'pending'
  | 'shortlisted'
  | 'accepted'
  | 'rejected'
  | 'withdrawn'

export interface UnlockedContact {
  email: string
  mobile: string
}

export interface JobApplicationRecord {
  id: string
  jobId: string
  workerId: string
  coverNote: string
  proposedRateInr: number
  status: JobApplicationStatus
  customerNote: string
  createdAt: string
  updatedAt: string
  job?: JobRecord
  worker?: WorkerProfile
  unlockedContact?: UnlockedContact | null
}

export interface CreateApplicationInput {
  jobId: string
  coverNote: string
  proposedRateInr: number
}

export interface CreateReviewInput {
  workerId: string
  jobId?: string | null
  rating: number
  comment: string
}

export interface AuthRegistrationResult {
  user: DemoUser | null
  needsEmailConfirmation: boolean
}

export type AiSource = 'gemini-2.5-flash' | 'smart-fallback'

export interface AiGeneratedWorkerProfile {
  source: AiSource
  categoryId: Exclude<TradeCategoryId, 'all'>
  tradeTitle: string
  skills: string[]
  experienceYears: number
  dailyRateInr: number
  preferredWorkType: PreferredWorkType
  city: string
  locality: string
  languages: string[]
  bio: string
}

export interface AiEnhancedPortfolio {
  source: AiSource
  title: string
  workCategory: string
  duration: string
  summary: string
  verificationTip: string
}

export interface AiWorkerRecommendationItem {
  workerId: string
  matchScore: number
  reason: string
}

export interface AiWorkerRecommendationResult {
  source: AiSource
  summary: string
  recommendations: AiWorkerRecommendationItem[]
}

export interface AiJobPitchResult {
  source: AiSource
  fitScore: number
  fitReason: string
  suggestedRateInr: number
  coverNote: string
}
