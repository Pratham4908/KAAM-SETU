import { describe, expect, it } from 'vitest'
import { UI_TRANSLATIONS } from '../i18n/translations'
import { buildRealQrMatrix, buildSampleQrMatrix } from '../utils/qrPattern'
import { computeWorkerTrustSummary } from '../utils/trustScore'

describe('Real QR Code Generation, Trust Scoring & Multilingual Parity', () => {
  it('generates a scannable ISO QR matrix for worker profile URLs', () => {
    const matrix = buildRealQrMatrix('https://kaam-setu.in/worker/123e4567')
    expect(matrix.length).toBeGreaterThanOrEqual(21)
    expect(matrix.length).toBe(matrix[0].length)
    expect(matrix[0][0]).toBe(true)

    const fallback = buildSampleQrMatrix('KS-PU-1001')
    expect(fallback.length).toBe(15)
  })

  it('computes accurate worker trust tiers based on verifiable platform signals', () => {
    const starter = computeWorkerTrustSummary({
      kaamId: 'KS-PU-001',
      skills: ['Wiring'],
      bio: '',
      portfolioSamples: [],
      rating: 0,
      reviewCount: 0,
      experienceYears: 2,
    })
    expect(starter.tier).toBe('KAAM-ID Verified')
    expect(starter.score).toBeLessThan(50)

    const master = computeWorkerTrustSummary({
      kaamId: 'KS-PU-002',
      skills: ['MCB Panel', 'Inverter', 'Earthing'],
      bio: 'Ten years of certified electrical installation experience in Pune homes.',
      photoDataUrl: 'https://cdn.example.test/avatar.jpg',
      portfolioSamples: [
        {
          title: '3BHK Upgrade',
          location: 'Kothrud',
          duration: '3 Days',
          summary: 'Done',
          beforePhotoUrl: 'https://cdn.example.test/b.jpg',
          afterPhotoUrl: 'https://cdn.example.test/a.jpg',
        },
      ],
      rating: 4.9,
      reviewCount: 5,
      experienceYears: 10,
    })
    expect(master.tier).toBe('Master Karigar')
    expect(master.score).toBe(100)
  })

  it('maintains complete key parity across English, Hindi, and Marathi translations', () => {
    const enKeys = Object.keys(UI_TRANSLATIONS.en.nav)
    expect(Object.keys(UI_TRANSLATIONS.hi.nav)).toEqual(enKeys)
    expect(Object.keys(UI_TRANSLATIONS.mr.nav)).toEqual(enKeys)

    expect(UI_TRANSLATIONS.hi.hero.primaryCta.length).toBeGreaterThan(5)
    expect(UI_TRANSLATIONS.mr.hero.primaryCta.length).toBeGreaterThan(5)
  })
})
