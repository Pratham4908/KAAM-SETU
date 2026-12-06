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

export interface PortfolioHighlight {
  title: string
  location: string
  duration: string
  summary: string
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
  languages: string[]
  skills: string[]
  bio: string
  recentHighlight: string
  verifiedSkillBadge: string
  portfolioSamples: PortfolioHighlight[]
  isDemoRegistered?: boolean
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

export interface DemoSession {
  userId: string
  role: UserRole
  issuedAt: string
  provider: 'demo-localstorage'
}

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
  photoDataUrl?: string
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
  identifier: string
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
}

export interface CustomerProfileUpdateInput {
  fullName: string
  mobile: string
  city: string
  locality: string
}
