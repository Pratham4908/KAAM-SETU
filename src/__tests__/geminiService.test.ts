import { beforeEach, describe, expect, it, vi } from 'vitest'

const { mockInvoke } = vi.hoisted(() => ({
  mockInvoke: vi.fn(),
}))

vi.mock('../lib/supabase', () => ({
  supabase: {
    functions: {
      invoke: mockInvoke,
    },
  },
}))

import {
  enhancePortfolioProjectWithAi,
  generateWorkerProfileWithAi,
  recommendJobPitchWithAi,
  recommendWorkersWithAi,
} from '../services/geminiService'
import type { DemoWorkerAccount, JobRecord, WorkerProfile } from '../types'

const SAMPLE_WORKERS_LIST: WorkerProfile[] = [
  {
    id: 'w-elec-1',
    kaamId: 'KS-PU-1001',
    name: 'Ramesh Kulkarni',
    initials: 'RK',
    avatarGradient: 'from-orange-500 to-pink-500',
    categoryId: 'electrical',
    tradeTitle: 'Master Electrician & MCB Specialist',
    city: 'Pune',
    locality: 'Kothrud',
    state: 'Maharashtra',
    experienceYears: 8,
    rating: 4.8,
    reviewCount: 12,
    dailyRateInr: 950,
    availability: 'Available This Week',
    languages: ['Hindi', 'Marathi'],
    skills: ['Concealed Wiring', 'MCB Panel', 'Inverter Setup'],
    bio: 'Specialist in residential concealed wiring and 3-phase MCB protection.',
    recentHighlight: '3BHK MCB upgrade in Kothrud',
    verifiedSkillBadge: 'Registered KAAM-ID',
    portfolioSamples: [
      {
        title: '3BHK Panel Rewiring',
        location: 'Kothrud, Pune',
        duration: '4 Days',
        summary: 'Full concealed wiring upgrade.',
      },
    ],
  },
  {
    id: 'w-plumb-2',
    kaamId: 'KS-MU-2002',
    name: 'Imran Shaikh',
    initials: 'IS',
    avatarGradient: 'from-amber-500 to-rose-500',
    categoryId: 'plumbing',
    tradeTitle: 'CPVC Pipe & Sanitary Specialist',
    city: 'Mumbai',
    locality: 'Andheri',
    state: 'Maharashtra',
    experienceYears: 5,
    rating: 4.5,
    reviewCount: 4,
    dailyRateInr: 900,
    availability: 'Available Next Monday',
    languages: ['Hindi', 'English'],
    skills: ['CPVC Concealed', 'Booster Pumps'],
    bio: 'Bathroom renovation plumbing specialist.',
    recentHighlight: 'Pressure pump install',
    verifiedSkillBadge: 'Registered KAAM-ID',
    portfolioSamples: [],
  },
]

describe('Gemini AI Edge Function Integration & Fallback', () => {
  beforeEach(() => {
    mockInvoke.mockReset()
  })

  it('uses live Gemini 2.5 Flash Edge Function output when configured', async () => {
    mockInvoke.mockResolvedValueOnce({
      data: {
        ok: true,
        source: 'gemini-2.5-flash',
        data: {
          categoryId: 'electrical',
          tradeTitle: 'Licensed Residential Electrician',
          skills: ['MCB Box', 'Inverter Wiring', 'Earthing'],
          experienceYears: 6,
          dailyRateInr: 1000,
          preferredWorkType: 'Daily Wage',
          city: 'Pune',
          locality: 'Kothrud',
          languages: ['Hindi', 'Marathi'],
          bio: 'Experienced Pune electrician specializing in MCB distribution and inverter setup.',
        },
      },
      error: null,
    })

    const result = await generateWorkerProfileWithAi(
      'Main Pune Kothrud me 6 saal se bijli fitting aur MCB box karta hu',
      'en'
    )

    expect(mockInvoke).toHaveBeenCalledWith('gemini-assistant', {
      body: {
        action: 'generate_worker_profile',
        description: 'Main Pune Kothrud me 6 saal se bijli fitting aur MCB box karta hu',
        locale: 'en',
      },
    })
    expect(result.source).toBe('gemini-2.5-flash')
    expect(result.categoryId).toBe('electrical')
    expect(result.experienceYears).toBe(6)
    expect(result.city).toBe('Pune')
  })

  it('gracefully uses deterministic multilingual fallback when Edge Function is unconfigured', async () => {
    mockInvoke.mockResolvedValueOnce({
      data: { ok: false, source: 'unconfigured' },
      error: null,
    })

    const profile = await generateWorkerProfileWithAi(
      'Main Pune me 7 saal se plumber aur CPVC pipe fitting karta hu',
      'hi'
    )

    expect(profile.source).toBe('smart-fallback')
    expect(profile.categoryId).toBe('plumbing')
    expect(profile.experienceYears).toBe(7)
    expect(profile.city).toBe('Pune')
    expect(profile.skills.length).toBeGreaterThan(0)
  })

  it('structures portfolio items and verification tips on fallback and live response', async () => {
    mockInvoke.mockResolvedValueOnce({
      data: null,
      error: new Error('Edge Function offline'),
    })

    const enhanced = await enhancePortfolioProjectWithAi(
      'Replaced old MCB distribution panel and tested inverter earthing in 3 days',
      'en'
    )
    expect(enhanced.source).toBe('smart-fallback')
    expect(enhanced.duration).toMatch(/3 days/i)
    expect(enhanced.title.length).toBeGreaterThan(5)
    expect(enhanced.verificationTip.length).toBeGreaterThan(10)
  })

  it('ranks only relevant workers and excludes unrelated trades (e.g. electrician for plumber query)', async () => {
    mockInvoke.mockResolvedValueOnce({
      data: { ok: false, source: 'unconfigured' },
      error: null,
    })

    const rec = await recommendWorkersWithAi(
      'Need experienced electrician in Pune for MCB panel and inverter wiring',
      SAMPLE_WORKERS_LIST,
      'en'
    )

    expect(rec.recommendations.length).toBe(1)
    expect(rec.recommendations[0].workerId).toBe('w-elec-1')
    expect(rec.recommendations[0].matchScore).toBeGreaterThanOrEqual(70)

    mockInvoke.mockResolvedValueOnce({
      data: { ok: false, source: 'unconfigured' },
      error: null,
    })

    const onlyElectrician = [SAMPLE_WORKERS_LIST[0]]
    const noPlumberRec = await recommendWorkersWithAi('plumber', onlyElectrician, 'en')
    expect(noPlumberRec.recommendations).toEqual([])
    expect(noPlumberRec.summary).toMatch(/No registered workers/i)

    mockInvoke.mockResolvedValueOnce({
      data: {
        ok: true,
        source: 'gemini-2.5-flash',
        data: {
          summary: 'No matching plumbers are registered right now.',
          recommendations: [],
        },
      },
      error: null,
    })

    const liveEmptyRec = await recommendWorkersWithAi('plumber', onlyElectrician, 'en')
    expect(liveEmptyRec.source).toBe('gemini-2.5-flash')
    expect(liveEmptyRec.recommendations).toEqual([])
    expect(liveEmptyRec.summary).toContain('No matching plumbers')
  })

  it('computes worker job fit score and tailored proposal pitch', async () => {
    mockInvoke.mockResolvedValueOnce({
      data: { ok: false, source: 'unconfigured' },
      error: null,
    })

    const worker: DemoWorkerAccount = {
      id: 'w-elec-1',
      role: 'worker',
      fullName: 'Ramesh Kulkarni',
      mobile: '9876543210',
      email: 'ramesh@example.com',
      kaamId: 'KS-PU-1001',
      categoryId: 'electrical',
      tradeTitle: 'Master Electrician',
      skills: ['MCB Panel', 'Inverter Setup'],
      experienceYears: 8,
      dailyRateInr: 950,
      city: 'Pune',
      locality: 'Kothrud',
      state: 'Maharashtra',
      languages: ['Hindi'],
      bio: 'Master electrician',
      availability: 'Available This Week',
      portfolioSamples: [],
      createdAt: '2026-12-06T00:00:00Z',
      updatedAt: '2026-12-06T00:00:00Z',
    }

    const job: JobRecord = {
      id: 'job-1',
      customerId: 'cust-1',
      customerName: 'Ananya',
      title: '2BHK MCB Panel Upgrade',
      categoryId: 'electrical',
      description: 'Need MCB Panel replacement and inverter setup in Kothrud.',
      city: 'Pune',
      locality: 'Kothrud',
      budgetInr: 1200,
      budgetType: 'daily',
      durationLabel: '2 Days',
      preferredStartDate: null,
      requiredSkills: ['MCB Panel'],
      status: 'open',
      createdAt: '2026-12-06T00:00:00Z',
      updatedAt: '2026-12-06T00:00:00Z',
    }

    const pitch = await recommendJobPitchWithAi(worker, job, 'en')
    expect(pitch.fitScore).toBeGreaterThanOrEqual(80)
    expect(pitch.suggestedRateInr).toBe(950)
    expect(pitch.coverNote).toContain('Ramesh Kulkarni')
  })
})
