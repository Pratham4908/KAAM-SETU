import { AuthApiError, AuthRetryableFetchError } from '@supabase/auth-js'
import { describe, expect, it, vi } from 'vitest'

vi.mock('../lib/supabase', () => ({
  supabase: {
    auth: {},
    from: vi.fn(),
    storage: {},
    functions: { invoke: vi.fn() },
  },
}))

import { formatSupabaseError } from '../services/supabaseService'
import { decodePortfolioItem, encodePortfolioSummary } from '../utils/portfolioMeta'

describe('Supabase Error Formatting & Portfolio Media Codec', () => {
  it('distinguishes true network failures (status 0) from HTTP 500 server responses', () => {
    const trueNetwork = new AuthRetryableFetchError('Failed to fetch', 0)
    expect(formatSupabaseError(trueNetwork, 'Registration failed.').message).toBe(
      'Network error reaching authentication service. Please check your connection and try again.'
    )

    const zeroUnknown = new AuthRetryableFetchError('{}', 0)
    expect(formatSupabaseError(zeroUnknown, 'Registration failed.').message).toBe(
      'Network error reaching authentication service. Please check your connection and try again.'
    )

    const signupTrigger500 = new AuthRetryableFetchError('Database error saving new user', 500)
    expect(formatSupabaseError(signupTrigger500, 'Worker registration failed.').message).toBe(
      'Unable to complete registration. Your mobile number may already be registered with another account, or your profile details could not be saved.'
    )

    const opaque500 = new AuthRetryableFetchError('{}', 500)
    expect(formatSupabaseError(opaque500, 'Worker registration failed.').message).toBe(
      'Worker registration failed.'
    )

    const gateway503 = new AuthRetryableFetchError('Service Unavailable', 503)
    expect(formatSupabaseError(gateway503, 'Worker registration failed.').message).toBe(
      'Authentication service is temporarily unavailable. Please try again in a moment.'
    )
  })

  it('formats AuthApiError and database constraint messages accurately', () => {
    const duplicateEmail = new AuthApiError('User already registered', 422, 'user_already_exists')
    expect(formatSupabaseError(duplicateEmail, 'Fallback').message).toMatch(/already registered/i)

    const unconfirmed = new AuthApiError('Email not confirmed', 400, 'email_not_confirmed')
    expect(formatSupabaseError(unconfirmed, 'Fallback').message).toMatch(/confirm your email/i)

    const duplicateMobile = {
      code: '23505',
      message: 'duplicate key value violates unique constraint "user_contacts_mobile_key"',
    }
    expect(formatSupabaseError(duplicateMobile, 'Fallback').message).toBe(
      'This mobile number is already registered with another account.'
    )
  })

  it('encodes and decodes Before/After portfolio metadata cleanly without altering clean text', () => {
    const encoded = encodePortfolioSummary(
      'Replaced old distribution board with RCCB and concealed copper conduits.',
      {
        workCategory: 'Electrical Panel Upgrade',
        beforePhotoUrl: 'https://cdn.example.test/before.jpg',
        afterPhotoUrl: 'https://cdn.example.test/after.jpg',
        videoUrl: 'https://video.example.test/demo',
      }
    )

    const decoded = decodePortfolioItem({
      id: 'pf-1',
      title: '2BHK MCB Panel Upgrade',
      location: 'Kothrud, Pune',
      duration: '3 Days',
      summary: encoded,
    })

    expect(decoded.summary).toBe(
      'Replaced old distribution board with RCCB and concealed copper conduits.'
    )
    expect(decoded.workCategory).toBe('Electrical Panel Upgrade')
    expect(decoded.beforePhotoUrl).toBe('https://cdn.example.test/before.jpg')
    expect(decoded.afterPhotoUrl).toBe('https://cdn.example.test/after.jpg')
    expect(decoded.videoUrl).toBe('https://video.example.test/demo')
  })
})
