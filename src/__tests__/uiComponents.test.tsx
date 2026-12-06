import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
    functions: { invoke: vi.fn() },
  },
}))

import { ActivityTimeline } from '../components/common/ActivityTimeline'
import { QrIdentityBadge } from '../components/common/QrIdentityBadge'
import { Navbar } from '../components/layout/Navbar'
import { BeforeAfterPortfolioCard } from '../components/workers/BeforeAfterPortfolioCard'
import { SkillAssessmentModal } from '../components/workers/SkillAssessmentModal'
import { WorkerCompareModal } from '../components/workers/WorkerCompareModal'
import { AuthProvider } from '../context/AuthContext'
import { LanguageProvider } from '../context/LanguageContext'
import type { WorkerProfile } from '../types'

describe('KAAM-SETU UI Components & Accessibility', () => {
  it('renders a scannable QR code badge with accessible label', () => {
    render(<QrIdentityBadge kaamId="KS-PU-8821" profilePath="/worker/123" size="md" />)
    expect(screen.getByLabelText('Scannable QR code for KS-PU-8821')).toBeInTheDocument()
  })

  it('toggles Before and After portfolio comparison photos cleanly', () => {
    render(
      <BeforeAfterPortfolioCard
        sample={{
          id: 'pf-1',
          title: 'MCB Panel Overhaul',
          location: 'Kothrud, Pune',
          duration: '2 Days',
          workCategory: 'Electrical',
          summary: 'Replaced old fuse box with 8-way MCB and RCCB protection.',
          beforePhotoUrl: 'https://cdn.example.test/before.jpg',
          afterPhotoUrl: 'https://cdn.example.test/after.jpg',
        }}
      />
    )

    expect(screen.getByText('Before & After Comparison')).toBeInTheDocument()
    expect(screen.getByAltText('MCB Panel Overhaul before work')).toBeInTheDocument()
    expect(screen.getByAltText('MCB Panel Overhaul after completion')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'before' }))
    expect(screen.getByAltText('MCB Panel Overhaul before work')).toBeInTheDocument()
    expect(screen.queryByAltText('MCB Panel Overhaul after completion')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'after' }))
    expect(screen.getByAltText('MCB Panel Overhaul after completion')).toBeInTheDocument()
  })

  it('compares multiple workers side-by-side inside WorkerCompareModal', () => {
    const mockWorkers: WorkerProfile[] = [
      {
        id: 'w1',
        kaamId: 'KS-PU-001',
        name: 'Ramesh',
        initials: 'R',
        avatarGradient: '',
        categoryId: 'electrical',
        tradeTitle: 'Electrician',
        city: 'Pune',
        state: 'MH',
        experienceYears: 7,
        rating: 4.8,
        reviewCount: 4,
        dailyRateInr: 900,
        availability: 'Available This Week',
        languages: ['Hindi'],
        skills: ['MCB'],
        bio: 'Electrician',
        recentHighlight: '',
        verifiedSkillBadge: 'Verified',
        portfolioSamples: [],
      },
      {
        id: 'w2',
        kaamId: 'KS-MU-002',
        name: 'Mahesh',
        initials: 'M',
        avatarGradient: '',
        categoryId: 'electrical',
        tradeTitle: 'Senior Wireman',
        city: 'Mumbai',
        state: 'MH',
        experienceYears: 10,
        rating: 4.9,
        reviewCount: 8,
        dailyRateInr: 1100,
        availability: 'Available Next Monday',
        languages: ['Marathi'],
        skills: ['Inverter'],
        bio: 'Wireman',
        recentHighlight: '',
        verifiedSkillBadge: 'Verified',
        portfolioSamples: [],
      },
    ]

    render(
      <MemoryRouter>
        <WorkerCompareModal workers={mockWorkers} onRemoveWorker={vi.fn()} onClose={vi.fn()} />
      </MemoryRouter>
    )

    expect(screen.getByText('Compare Workers Side-by-Side (2)')).toBeInTheDocument()
    expect(screen.getByText('₹900 / day')).toBeInTheDocument()
    expect(screen.getByText('₹1,100 / day')).toBeInTheDocument()
  })

  it('switches UI language across Navbar cleanly between EN, HI, and MR', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <AuthProvider>
            <Navbar />
          </AuthProvider>
        </LanguageProvider>
      </MemoryRouter>
    )

    expect(screen.getByText('Find Workers')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Switch language to Hindi' }))
    expect(screen.getByText('कारीगर खोजें')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Switch language to Marathi' }))
    expect(screen.getByText('कारागीर शोधा')).toBeInTheDocument()
  })

  it('verifies SkillAssessmentModal quiz pass & ActivityTimeline rendering', () => {
    const onPassed = vi.fn()
    render(
      <>
        <SkillAssessmentModal categoryId="electrical" open onClose={vi.fn()} onPassed={onPassed} />
        <ActivityTimeline
          events={[
            {
              id: 'e1',
              title: 'Accepted for MCB Job',
              detail: 'Customer contact unlocked',
              timestamp: '2026-12-06T10:00:00Z',
              tone: 'success',
            },
          ]}
        />
      </>
    )

    fireEvent.click(screen.getByRole('button', { name: 'RCCB / ELCB' }))
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Isolate main breaker & verify zero voltage with tester',
      })
    )
    fireEvent.click(screen.getByRole('button', { name: 'Verify Answers' }))
    expect(onPassed).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/Skill Check Passed/)).toBeInTheDocument()
    expect(screen.getByText('Accepted for MCB Job')).toBeInTheDocument()
  })
})
