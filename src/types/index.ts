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
  experienceYears: number
  rating: number
  reviewCount: number
  dailyRateInr: number
  availability: 'Available This Week' | 'Available Next Monday' | 'Booked Until Friday'
  languages: string[]
  skills: string[]
  bio: string
  recentHighlight: string
  verifiedSkillBadge: string
  portfolioSamples: PortfolioHighlight[]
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
