import type { WorkerProfile } from '../types'

export interface WorkerTrustSummary {
  score: number
  tier: 'KAAM-ID Verified' | 'Portfolio Proven' | 'Master Karigar'
  signals: Array<{ label: string; met: boolean }>
}

/**
 * Derives verifiable trust & work-evidence indicators directly from profile,
 * portfolio photos, and customer review history.
 */
export function computeWorkerTrustSummary(worker: Pick<
  WorkerProfile,
  'kaamId' | 'skills' | 'bio' | 'photoDataUrl' | 'portfolioSamples' | 'rating' | 'reviewCount' | 'experienceYears'
>): WorkerTrustSummary {
  const hasBeforeAfter = worker.portfolioSamples.some(
    (item) => Boolean(item.beforePhotoUrl && item.afterPhotoUrl)
  )

  const signals = [
    { label: 'Digital KAAM-ID Active', met: Boolean(worker.kaamId) },
    { label: 'Verified Trade Skills & Bio', met: worker.skills.length >= 2 && worker.bio.trim().length >= 20 },
    { label: 'Portfolio Evidence Uploaded', met: worker.portfolioSamples.length >= 1 },
    { label: 'Before/After Visual Proof', met: hasBeforeAfter || worker.portfolioSamples.length >= 2 },
    { label: 'Customer Rated & Reviewed', met: worker.reviewCount >= 1 && worker.rating >= 4 },
  ]

  const metCount = signals.filter((s) => s.met).length
  const experienceBonus = worker.experienceYears >= 5 ? 10 : 0
  const photoBonus = worker.photoDataUrl ? 10 : 0
  const score = Math.min(100, metCount * 16 + experienceBonus + photoBonus)

  const tier: WorkerTrustSummary['tier'] =
    score >= 80 && worker.reviewCount >= 1
      ? 'Master Karigar'
      : score >= 50 || worker.portfolioSamples.length >= 1
        ? 'Portfolio Proven'
        : 'KAAM-ID Verified'

  return { score, tier, signals }
}
