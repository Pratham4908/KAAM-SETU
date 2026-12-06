import { describe, expect, it } from 'vitest'
import {
  isValidEmail,
  isValidIndianMobile,
  normalizeIndianMobile,
  validateCustomerRegistration,
  validateJobApplication,
  validateJobCreation,
  validatePortfolioItem,
  validateReviewInput,
  validateWorkerProfileUpdate,
  validateWorkerRegistration,
} from '../utils/validation'

describe('KAAM-SETU Input Validation', () => {
  it('normalizes and validates Indian mobile numbers across prefixes', () => {
    expect(normalizeIndianMobile('+91 98765-43210')).toBe('9876543210')
    expect(normalizeIndianMobile('09876543210')).toBe('9876543210')
    expect(normalizeIndianMobile('919876543210')).toBe('9876543210')
    expect(isValidIndianMobile('9876543210')).toBe(true)
    expect(isValidIndianMobile('5876543210')).toBe(false)
    expect(isValidIndianMobile('98abc43210')).toBe(false)
  })

  it('validates email formatting cleanly', () => {
    expect(isValidEmail('ramesh.karigar@example.com')).toBe(true)
    expect(isValidEmail('bad-email')).toBe(false)
    expect(isValidEmail('user@domain')).toBe(false)
  })

  it('enforces whole-integer experience years and valid worker registration fields', () => {
    const valid = validateWorkerRegistration({
      fullName: 'Ramesh Kulkarni',
      mobile: '9876543210',
      email: 'ramesh@example.com',
      password: 'password123',
      confirmPassword: 'password123',
      categoryId: 'electrical',
      tradeTitle: 'Master Electrician',
      skills: ['MCB Panel'],
      experienceYears: 5,
      city: 'Pune',
      locality: 'Kothrud',
      languages: ['Hindi', 'Marathi'],
    })
    expect(Object.keys(valid)).toHaveLength(0)

    const invalid = validateWorkerRegistration({
      fullName: 'R',
      mobile: '1234567890',
      email: 'bad',
      password: '123',
      confirmPassword: '456',
      categoryId: 'electrical',
      tradeTitle: 'A',
      skills: [],
      experienceYears: 3.5,
      city: '',
      locality: '',
      languages: [],
    })
    expect(invalid.fullName).toBeDefined()
    expect(invalid.mobile).toBeDefined()
    expect(invalid.email).toBeDefined()
    expect(invalid.password).toBeDefined()
    expect(invalid.confirmPassword).toBeDefined()
    expect(invalid.experienceYears).toMatch(/whole/i)
    expect(invalid.skills).toBeDefined()
    expect(invalid.languages).toBeDefined()
  })

  it('validates customer registration and profile updates', () => {
    const errs = validateCustomerRegistration({
      fullName: 'Ananya Deshmukh',
      mobile: '9822012345',
      email: 'ananya@example.com',
      password: 'password123',
      confirmPassword: 'password123',
      city: 'Pune',
      locality: 'Baner',
    })
    expect(Object.keys(errs)).toHaveLength(0)

    const workerProfileDecimalErr = validateWorkerProfileUpdate({
      fullName: 'Suresh',
      categoryId: 'plumbing',
      tradeTitle: 'Plumber',
      skills: ['CPVC'],
      experienceYears: 2.5,
      dailyRateInr: 950.75,
      city: 'Pune',
      locality: 'Baner',
      languages: ['Hindi'],
      bio: 'Clean plumbing work',
    })
    expect(workerProfileDecimalErr.experienceYears).toBeDefined()
    expect(workerProfileDecimalErr.dailyRateInr).toBeDefined()
  })

  it('validates integer job budgets, proposed rates, portfolio items, and reviews', () => {
    const jobErrs = validateJobCreation({
      title: 'Panel Upgrade',
      categoryId: 'electrical',
      description: 'Need full 3-phase DB replacement and testing cleanly.',
      city: 'Pune',
      locality: 'Baner',
      budgetInr: 1500.5,
      budgetType: 'daily',
      durationLabel: '2 Days',
      preferredStartDate: '',
      requiredSkills: ['MCB'],
    })
    expect(jobErrs.budgetInr).toMatch(/whole-rupee/i)

    const appErrs = validateJobApplication({
      jobId: 'job-1',
      coverNote: 'Experienced electrician ready to start immediately.',
      proposedRateInr: 1200.25,
    })
    expect(appErrs.proposedRateInr).toMatch(/whole-rupee/i)

    const pfErrs = validatePortfolioItem({
      title: 'Ab',
      location: 'X',
      duration: 'D',
      summary: 'Short',
    })
    expect(pfErrs.title && pfErrs.location && pfErrs.duration && pfErrs.summary).toBeDefined()

    const revErrs = validateReviewInput({
      workerId: 'worker-1',
      rating: 6,
      comment: 'ok',
    })
    expect(revErrs.rating && revErrs.comment).toBeDefined()
  })
})
