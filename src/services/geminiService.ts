import { WORKER_CATEGORIES } from '../data/sampleLandingData'
import { supabase } from '../lib/supabase'
import type {
  AiEnhancedPortfolio,
  AiGeneratedWorkerProfile,
  AiJobPitchResult,
  AiWorkerRecommendationItem,
  AiWorkerRecommendationResult,
  AppLocale,
  DemoWorkerAccount,
  JobRecord,
  PreferredWorkType,
  TradeCategoryId,
  WorkerProfile,
} from '../types'

type WorkerCategoryExcludeAll = Exclude<TradeCategoryId, 'all'>

const TRADE_KEYWORDS: Array<{
  categoryId: WorkerCategoryExcludeAll
  keywords: string[]
  defaultTitle: string
  defaultRate: number
  defaultSkills: string[]
}> = [
  {
    categoryId: 'electrical',
    keywords: ['electric', 'wiring', 'bijli', 'mcb', 'inverter', 'earthing', 'panel', 'switch', 'fan', 'light', 'बिजली', 'वायरिंग', 'इलेक्ट्रिशियन'],
    defaultTitle: 'Master Electrician & Wiring Specialist',
    defaultRate: 950,
    defaultSkills: ['Concealed Wiring', 'MCB & DB Panel', 'Inverter Setup'],
  },
  {
    categoryId: 'plumbing',
    keywords: ['plumb', 'pipe', 'cpvc', 'upvc', 'tap', 'tank', 'leak', 'bathroom', 'pump', 'नल', 'प्लंबर', 'पाइप'],
    defaultTitle: 'Plumbing & CPVC Pipe Specialist',
    defaultRate: 900,
    defaultSkills: ['CPVC Concealed', 'Booster Pumps', 'Sanitary Fitout'],
  },
  {
    categoryId: 'masonry',
    keywords: ['mason', 'rajmistri', 'brick', 'plaster', 'rcc', 'civil', 'concrete', 'waterproof', 'wall', 'गवंडी', 'राजमिस्त्री', 'प्लास्टर'],
    defaultTitle: 'Civil Mason & Renovation Specialist',
    defaultRate: 1100,
    defaultSkills: ['RCC & Shuttering', 'Brick Masonry', 'Waterproof Plaster'],
  },
  {
    categoryId: 'carpentry',
    keywords: ['carpen', 'wood', 'furniture', 'kitchen', 'wardrobe', 'door', 'badhai', 'sutar', 'फर्नीचर', 'सुतार', 'बढ़ई'],
    defaultTitle: 'Modular Carpenter & Woodwork Artisan',
    defaultRate: 1150,
    defaultSkills: ['Modular Kitchen', 'Teak Joinery', 'Wardrobe Fitout'],
  },
  {
    categoryId: 'painting',
    keywords: ['paint', 'pop', 'gypsum', 'texture', 'putty', 'primer', 'wall', 'ceiling', 'पेंटर', 'रंग'],
    defaultTitle: 'Exterior & Interior Painter / POP Specialist',
    defaultRate: 850,
    defaultSkills: ['Gypsum POP', 'Texture Finish', 'Damp-Proof Coat'],
  },
  {
    categoryId: 'hvac-solar',
    keywords: ['ac', 'solar', 'hvac', 'fridge', 'cooling', 'panel', 'inverter', 'सोलर', 'एसी'],
    defaultTitle: 'AC & Rooftop Solar Technician',
    defaultRate: 1050,
    defaultSkills: ['Rooftop Solar', 'Split & VRF AC', 'Gas Charging'],
  },
  {
    categoryId: 'welding',
    keywords: ['weld', 'iron', 'steel', 'grill', 'gate', 'lohar', 'fabrication', 'shed', 'वेल्डिंग', 'लोहार'],
    defaultTitle: 'Fabrication & MS/SS Welder',
    defaultRate: 1000,
    defaultSkills: ['SS Railings', 'MS Shed Trusses', 'Safety Grills'],
  },
  {
    categoryId: 'flooring',
    keywords: ['tile', 'marble', 'granite', 'floor', 'vitrified', 'grout', 'टाइल', 'मार्बल'],
    defaultTitle: 'Tile & Marble Flooring Specialist',
    defaultRate: 1050,
    defaultSkills: ['Vitrified Tiles', 'Granite Laying', 'Epoxy Grouting'],
  },
]

const INDIAN_CITIES = [
  'Pune',
  'Mumbai',
  'Delhi',
  'Bengaluru',
  'Hyderabad',
  'Jaipur',
  'Ahmedabad',
  'Lucknow',
  'Nagpur',
  'Nashik',
  'Surat',
  'Indore',
]

function sanitizeCategory(raw: string | undefined): WorkerCategoryExcludeAll {
  const valid = WORKER_CATEGORIES.map((c) => c.id)
  return valid.includes(raw as WorkerCategoryExcludeAll)
    ? (raw as WorkerCategoryExcludeAll)
    : 'electrical'
}

function sanitizeWorkType(raw: string | undefined): PreferredWorkType {
  const allowed: PreferredWorkType[] = [
    'Daily Wage',
    'Contract / Project',
    'Full-Time Site',
    'Emergency / On-Call',
  ]
  return allowed.includes(raw as PreferredWorkType) ? (raw as PreferredWorkType) : 'Daily Wage'
}

async function invokeGeminiEdge<T>(body: Record<string, unknown>): Promise<{
  ok: true
  source: 'gemini-2.5-flash'
  data: T
} | null> {
  try {
    const { data, error } = await supabase.functions.invoke<{
      ok?: boolean
      source?: string
      data?: T
    }>('gemini-assistant', { body })

    if (error || !data?.ok || !data.data) {
      return null
    }
    return {
      ok: true,
      source: 'gemini-2.5-flash',
      data: data.data,
    }
  } catch {
    return null
  }
}

export function fallbackGenerateWorkerProfile(
  description: string,
  locale: AppLocale = 'en'
): AiGeneratedWorkerProfile {
  const lower = description.toLowerCase()

  let bestTrade = TRADE_KEYWORDS[0]
  let bestHits = -1
  for (const candidate of TRADE_KEYWORDS) {
    const hits = candidate.keywords.reduce(
      (sum, kw) => (lower.includes(kw) ? sum + 1 : sum),
      0
    )
    if (hits > bestHits) {
      bestHits = hits
      bestTrade = candidate
    }
  }

  const expMatch = lower.match(/(\d{1,2})\s*(?:\+?\s*)?(?:years|yrs|year|yr|saal|sal|varsh|वर्ष|साल)/i)
  const parsedExp = expMatch ? Math.max(0, Math.min(45, Number(expMatch[1]))) : 4

  const matchedCity = INDIAN_CITIES.find((c) => lower.includes(c.toLowerCase())) ?? ''

  const detectedLanguages = new Set<string>(['Hindi'])
  if (lower.includes('marathi') || lower.includes('मराठी') || matchedCity === 'Pune' || matchedCity === 'Mumbai') {
    detectedLanguages.add('Marathi')
  }
  if (lower.includes('english') || /[a-z]{5,}/i.test(description)) {
    detectedLanguages.add('English')
  }
  if (lower.includes('gujarati')) detectedLanguages.add('Gujarati')
  if (lower.includes('tamil')) detectedLanguages.add('Tamil')
  if (lower.includes('telugu')) detectedLanguages.add('Telugu')
  if (lower.includes('kannada')) detectedLanguages.add('Kannada')
  if (lower.includes('bengali')) detectedLanguages.add('Bengali')

  const preferredWorkType: PreferredWorkType =
    lower.includes('contract') || lower.includes('theka') || lower.includes('project')
      ? 'Contract / Project'
      : lower.includes('emergency') || lower.includes('24x7') || lower.includes('urgent')
        ? 'Emergency / On-Call'
        : 'Daily Wage'

  const bioByLocale: Record<AppLocale, string> = {
    en: `${bestTrade.defaultTitle} with ${parsedExp} years of hands-on residential and commercial site experience${matchedCity ? ` across ${matchedCity}` : ''}. Focused on clean execution, safety compliance, and timely handover.`,
    hi: `${parsedExp} वर्षों के व्यावहारिक अनुभव के साथ कुशल ${bestTrade.defaultTitle}${matchedCity ? ` (${matchedCity})` : ''}। सुरक्षित, साफ-सुथरा और समय पर कार्य पूरा करने के लिए प्रतिबद्ध।`,
    mr: `${parsedExp} वर्षांच्या प्रत्यक्ष अनुभवासह कुशल ${bestTrade.defaultTitle}${matchedCity ? ` (${matchedCity})` : ''}. दर्जेदार, सुरक्षित आणि वेळेवर काम पूर्ण करण्याची हमी.`,
  }

  return {
    source: 'smart-fallback',
    categoryId: bestTrade.categoryId,
    tradeTitle: bestTrade.defaultTitle,
    skills: bestTrade.defaultSkills,
    experienceYears: parsedExp,
    dailyRateInr: bestTrade.defaultRate + Math.min(400, parsedExp * 40),
    preferredWorkType,
    city: matchedCity,
    locality: '',
    languages: Array.from(detectedLanguages),
    bio: bioByLocale[locale],
  }
}

export async function generateWorkerProfileWithAi(
  description: string,
  locale: AppLocale
): Promise<AiGeneratedWorkerProfile> {
  const remote = await invokeGeminiEdge<{
    categoryId?: string
    tradeTitle?: string
    skills?: string[]
    experienceYears?: number
    dailyRateInr?: number
    preferredWorkType?: string
    city?: string
    locality?: string
    languages?: string[]
    bio?: string
  }>({
    action: 'generate_worker_profile',
    description,
    locale,
  })

  if (remote) {
    const d = remote.data
    return {
      source: 'gemini-2.5-flash',
      categoryId: sanitizeCategory(d.categoryId),
      tradeTitle: d.tradeTitle?.trim() || 'Skilled Tradesperson',
      skills: Array.isArray(d.skills) && d.skills.length > 0 ? d.skills.slice(0, 8) : ['General Trade Work'],
      experienceYears: Math.max(0, Math.min(60, Math.round(Number(d.experienceYears) || 2))),
      dailyRateInr: Math.max(200, Math.min(25000, Math.round(Number(d.dailyRateInr) || 900))),
      preferredWorkType: sanitizeWorkType(d.preferredWorkType),
      city: d.city?.trim() ?? '',
      locality: d.locality?.trim() ?? '',
      languages: Array.isArray(d.languages) && d.languages.length > 0 ? d.languages : ['Hindi'],
      bio: d.bio?.trim() || description.trim(),
    }
  }

  return fallbackGenerateWorkerProfile(description, locale)
}

export function fallbackEnhancePortfolioProject(notes: string): AiEnhancedPortfolio {
  const lower = notes.toLowerCase()
  const matched = TRADE_KEYWORDS.find((t) => t.keywords.some((kw) => lower.includes(kw)))
  const durationMatch = notes.match(/(\d+\s*(?:days?|weeks?|hrs?|hours?|दिन|सप्ताह))/i)

  const categoryLabel = matched
    ? WORKER_CATEGORIES.find((c) => c.id === matched.categoryId)?.name ?? 'Site Project'
    : 'Completed Site Project'

  const cleanPreview = notes.trim().replace(/\s+/g, ' ')
  const shortTitle =
    cleanPreview.length > 44 ? `${cleanPreview.slice(0, 41).trim()}...` : cleanPreview

  return {
    source: 'smart-fallback',
    title: shortTitle.charAt(0).toUpperCase() + shortTitle.slice(1),
    workCategory: categoryLabel,
    duration: durationMatch ? durationMatch[1] : '3 Days',
    summary: `Executed ${cleanPreview}. Verified materials, site safety compliance, and final client inspection completed cleanly.`,
    verificationTip: 'Add clear Before & After photos to boost customer trust on your KAAM-ID profile.',
  }
}

export async function enhancePortfolioProjectWithAi(
  projectNotes: string,
  locale: AppLocale
): Promise<AiEnhancedPortfolio> {
  const remote = await invokeGeminiEdge<{
    title?: string
    workCategory?: string
    duration?: string
    summary?: string
    verificationTip?: string
  }>({
    action: 'enhance_portfolio_project',
    projectNotes,
    locale,
  })

  if (remote) {
    const d = remote.data
    return {
      source: 'gemini-2.5-flash',
      title: d.title?.trim() || 'Completed Trade Project',
      workCategory: d.workCategory?.trim() || 'Completed Site Project',
      duration: d.duration?.trim() || '3 Days',
      summary: d.summary?.trim() || projectNotes.trim(),
      verificationTip:
        d.verificationTip?.trim() ||
        'Upload clear Before and After photos to document workmanship.',
    }
  }

  return fallbackEnhancePortfolioProject(projectNotes)
}

const REQUIREMENT_STOPWORDS = new Set([
  'a', 'an', 'the', 'in', 'on', 'at', 'for', 'to', 'of', 'with', 'and', 'or', 'near',
  'need', 'needed', 'want', 'wanted', 'looking', 'find', 'hire', 'worker', 'workers',
  'work', 'job', 'urgent', 'experienced', 'good', 'best', 'local', 'me', 'se', 'hai',
  'chahiye', 'hava', 'kaam', 'karigar',
])

export function fallbackRecommendWorkers(
  requirement: string,
  workers: WorkerProfile[]
): AiWorkerRecommendationResult {
  const normalizedReq = requirement.trim().toLowerCase()
  const tokens = normalizedReq
    .split(/[\s,.;:!?()/\\-]+/)
    .filter((t) => t.length >= 2 && !REQUIREMENT_STOPWORDS.has(t))

  const matchedTrade = TRADE_KEYWORDS.find((t) =>
    t.keywords.some((kw) => normalizedReq.includes(kw))
  )

  const scored: AiWorkerRecommendationItem[] = workers
    .flatMap((w) => {
      let relevanceScore = 0
      const reasons: string[] = []

      const isTradeMatch = Boolean(matchedTrade && w.categoryId === matchedTrade.categoryId)
      if (isTradeMatch) {
        relevanceScore += 62
        reasons.push(`Direct ${w.tradeTitle} trade match`)
      }

      const haystack = `${w.name} ${w.tradeTitle} ${w.city} ${w.locality ?? ''} ${w.skills.join(' ')} ${w.bio}`.toLowerCase()
      const nonCityTokens = tokens.filter((tok) => !INDIAN_CITIES.some((c) => c.toLowerCase() === tok))
      const skillHits = nonCityTokens.filter((tok) => haystack.includes(tok))
      const cityHits = tokens.filter(
        (tok) =>
          INDIAN_CITIES.some((c) => c.toLowerCase() === tok) &&
          `${w.city} ${w.locality ?? ''}`.toLowerCase().includes(tok)
      )

      const hasRequestedTradeSkill = Boolean(
        matchedTrade &&
          matchedTrade.keywords.some((kw) =>
            `${w.tradeTitle} ${w.skills.join(' ')}`.toLowerCase().includes(kw)
          )
      )

      if (skillHits.length > 0) {
        relevanceScore += isTradeMatch
          ? Math.min(20, skillHits.length * 7)
          : Math.min(60, 46 + skillHits.length * 10)
        reasons.push(`Matches ${skillHits.slice(0, 3).join(', ')}`)
      }

      if (matchedTrade && !isTradeMatch && !hasRequestedTradeSkill) {
        return []
      }
      if (!matchedTrade && skillHits.length === 0) {
        return []
      }

      if (cityHits.length > 0) {
        relevanceScore += 8
        reasons.push(`Located in ${w.city}`)
      }
      if (w.portfolioSamples.length > 0) {
        relevanceScore += 6
        reasons.push(`${w.portfolioSamples.length} portfolio sample${w.portfolioSamples.length > 1 ? 's' : ''}`)
      }
      if (w.reviewCount > 0 && w.rating >= 4) {
        relevanceScore += 5
        reasons.push(`${w.rating.toFixed(1)}★ rated`)
      }
      if (w.availability === 'Available This Week') {
        relevanceScore += 4
        reasons.push('Available this week')
      }

      const finalScore = Math.min(99, relevanceScore)
      if (finalScore < 45) {
        return []
      }

      return [
        {
          workerId: w.id,
          matchScore: finalScore,
          reason: reasons.length > 0 ? reasons.join(' · ') : `${w.experienceYears} yrs experience in ${w.city}`,
        },
      ]
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 4)

  const tradeHint = matchedTrade ? matchedTrade.defaultTitle : requirement.trim()

  return {
    source: 'smart-fallback',
    summary:
      scored.length > 0
        ? `Ranked top ${scored.length} matching worker${scored.length === 1 ? '' : 's'} by trade alignment, skills, portfolio proof, and availability.`
        : `No registered workers currently match "${tradeHint}". Available profiles in the directory belong to other trades.`,
    recommendations: scored,
  }
}

export async function recommendWorkersWithAi(
  requirement: string,
  workers: WorkerProfile[],
  locale: AppLocale
): Promise<AiWorkerRecommendationResult> {
  const remote = await invokeGeminiEdge<{
    summary?: string
    recommendations?: AiWorkerRecommendationItem[]
  }>({
    action: 'recommend_workers',
    requirement,
    locale,
    workers: workers.slice(0, 20).map((w) => ({
      id: w.id,
      name: w.name,
      categoryId: w.categoryId,
      tradeTitle: w.tradeTitle,
      city: w.city,
      experienceYears: w.experienceYears,
      dailyRateInr: w.dailyRateInr,
      availability: w.availability,
      rating: w.rating,
      reviewCount: w.reviewCount,
      portfolioCount: w.portfolioSamples.length,
      skills: w.skills,
    })),
  })

  if (remote && Array.isArray(remote.data.recommendations)) {
    const validIds = new Set(workers.map((w) => w.id))
    const cleaned = remote.data.recommendations
      .filter((r) => validIds.has(r.workerId))
      .map((r) => ({
        workerId: r.workerId,
        matchScore: Math.max(1, Math.min(100, Math.round(Number(r.matchScore) || 75))),
        reason: r.reason?.trim() || 'Recommended match',
      }))
      .filter((r) => r.matchScore >= 45)
    return {
      source: 'gemini-2.5-flash',
      summary:
        remote.data.summary?.trim() ||
        (cleaned.length > 0
          ? 'Recommended by Gemini AI based on trade, skills, and portfolio.'
          : 'No registered workers matched this requirement.'),
      recommendations: cleaned,
    }
  }

  return fallbackRecommendWorkers(requirement, workers)
}

export function fallbackRecommendJobPitch(
  worker: Pick<DemoWorkerAccount, 'fullName' | 'categoryId' | 'tradeTitle' | 'city' | 'experienceYears' | 'dailyRateInr' | 'skills'>,
  job: Pick<JobRecord, 'id' | 'title' | 'categoryId' | 'description' | 'city' | 'budgetInr' | 'budgetType' | 'requiredSkills'>
): AiJobPitchResult {
  let score = 55
  const reasons: string[] = []

  if (worker.categoryId === job.categoryId) {
    score += 25
    reasons.push('Exact trade match')
  }
  if (worker.city.trim().toLowerCase() === job.city.trim().toLowerCase()) {
    score += 10
    reasons.push(`Local to ${job.city}`)
  }

  const jobText = `${job.title} ${job.description} ${job.requiredSkills.join(' ')}`.toLowerCase()
  const matchedSkills = worker.skills.filter((s) => jobText.includes(s.toLowerCase()))
  if (matchedSkills.length > 0) {
    score += Math.min(10, matchedSkills.length * 5)
    reasons.push(`Covers ${matchedSkills.slice(0, 2).join(', ')}`)
  }

  const suggestedRate =
    job.budgetType === 'daily'
      ? Math.min(job.budgetInr, Math.max(200, worker.dailyRateInr))
      : job.budgetInr

  return {
    source: 'smart-fallback',
    fitScore: Math.min(99, score),
    fitReason: reasons.length > 0 ? reasons.join(' · ') : 'Relevant site opportunity',
    suggestedRateInr: Math.round(suggestedRate),
    coverNote: `Namaste, I am ${worker.fullName}, a ${worker.tradeTitle} with ${worker.experienceYears} years of hands-on experience (${worker.skills.slice(0, 3).join(', ')}). I have my own tools, follow safe site practices, and can start in ${job.city} on schedule.`,
  }
}

export async function recommendJobPitchWithAi(
  worker: DemoWorkerAccount,
  job: JobRecord,
  locale: AppLocale
): Promise<AiJobPitchResult> {
  const remote = await invokeGeminiEdge<{
    fitScore?: number
    fitReason?: string
    suggestedRateInr?: number
    coverNote?: string
  }>({
    action: 'recommend_jobs_and_pitch',
    locale,
    worker: {
      fullName: worker.fullName,
      categoryId: worker.categoryId,
      tradeTitle: worker.tradeTitle,
      city: worker.city,
      experienceYears: worker.experienceYears,
      dailyRateInr: worker.dailyRateInr,
      skills: worker.skills,
    },
    job: {
      id: job.id,
      title: job.title,
      categoryId: job.categoryId,
      description: job.description,
      city: job.city,
      budgetInr: job.budgetInr,
      budgetType: job.budgetType,
      requiredSkills: job.requiredSkills,
    },
  })

  if (remote) {
    const d = remote.data
    return {
      source: 'gemini-2.5-flash',
      fitScore: Math.max(1, Math.min(100, Math.round(Number(d.fitScore) || 82))),
      fitReason: d.fitReason?.trim() || 'Matched by Gemini AI',
      suggestedRateInr: Math.max(200, Math.min(5000000, Math.round(Number(d.suggestedRateInr) || worker.dailyRateInr))),
      coverNote: d.coverNote?.trim() || fallbackRecommendJobPitch(worker, job).coverNote,
    }
  }

  return fallbackRecommendJobPitch(worker, job)
}
