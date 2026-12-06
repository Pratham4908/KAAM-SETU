import type {
  CreateApplicationInput,
  CreateJobInput,
  CreateReviewInput,
  CustomerProfileUpdateInput,
  CustomerRegistrationInput,
  LoginInput,
  PortfolioHighlight,
  WorkerProfileUpdateInput,
  WorkerRegistrationInput,
} from '../types'

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/

/**
 * Strips spaces, dashes, and optional +91 / 0 prefix to extract a 10-digit Indian mobile number.
 */
export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/[\s\-()]/g, '')
  if (digits.startsWith('+91') && digits.length === 13) {
    return digits.slice(3)
  }
  if (digits.startsWith('91') && digits.length === 12) {
    return digits.slice(2)
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return digits.slice(1)
  }
  return digits
}

export function isValidIndianMobile(raw: string): boolean {
  return INDIAN_MOBILE_REGEX.test(normalizeIndianMobile(raw))
}

export function isValidEmail(raw: string): boolean {
  return EMAIL_REGEX.test(raw.trim())
}

function validateCommonAccountFields(input: {
  fullName: string
  mobile: string
  email: string
  password: string
  confirmPassword: string
  city: string
  locality: string
}): FieldErrors<
  'fullName' | 'mobile' | 'email' | 'password' | 'confirmPassword' | 'city' | 'locality'
> {
  const errors: FieldErrors<
    'fullName' | 'mobile' | 'email' | 'password' | 'confirmPassword' | 'city' | 'locality'
  > = {}

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Enter your full name (at least 2 characters).'
  }

  if (!isValidIndianMobile(input.mobile)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6–9.'
  }

  if (!isValidEmail(input.email)) {
    errors.email = 'Enter a valid email address (e.g. name@example.com).'
  }

  if (input.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.'
  }

  if (input.confirmPassword !== input.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (input.city.trim().length < 2) {
    errors.city = 'Enter your city or town.'
  }

  if (input.locality.trim().length < 2) {
    errors.locality = 'Enter your locality or neighbourhood.'
  }

  return errors
}

export function validateWorkerRegistration(
  input: WorkerRegistrationInput
): FieldErrors<keyof WorkerRegistrationInput> {
  const errors: FieldErrors<keyof WorkerRegistrationInput> = {
    ...validateCommonAccountFields(input),
  }

  if (!input.categoryId) {
    errors.categoryId = 'Select your primary profession or trade.'
  }

  if (input.tradeTitle.trim().length < 2) {
    errors.tradeTitle = 'Enter your trade role (e.g. Master Electrician).'
  }

  if (input.skills.length === 0) {
    errors.skills = 'Add at least 1 core skill.'
  }

  if (
    Number.isNaN(input.experienceYears) ||
    !Number.isInteger(input.experienceYears) ||
    input.experienceYears < 0 ||
    input.experienceYears > 60
  ) {
    errors.experienceYears = 'Enter whole years of experience between 0 and 60.'
  }

  if (input.languages.length === 0) {
    errors.languages = 'Select at least 1 spoken language.'
  }

  return errors
}

export function validateCustomerRegistration(
  input: CustomerRegistrationInput
): FieldErrors<keyof CustomerRegistrationInput> {
  return validateCommonAccountFields(input)
}

export function validateLogin(input: LoginInput): FieldErrors<keyof LoginInput> {
  const errors: FieldErrors<keyof LoginInput> = {}
  const trimmed = input.email.trim()

  if (!trimmed) {
    errors.email = 'Enter your registered email address.'
  } else if (!isValidEmail(trimmed)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!input.password) {
    errors.password = 'Enter your password.'
  }

  return errors
}

export function validateWorkerProfileUpdate(
  input: WorkerProfileUpdateInput
): FieldErrors<keyof WorkerProfileUpdateInput> {
  const errors: FieldErrors<keyof WorkerProfileUpdateInput> = {}

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.'
  }
  if (input.tradeTitle.trim().length < 2) {
    errors.tradeTitle = 'Enter a valid profession or trade title.'
  }
  if (input.skills.length === 0) {
    errors.skills = 'Keep at least 1 skill listed.'
  }
  if (
    Number.isNaN(input.experienceYears) ||
    !Number.isInteger(input.experienceYears) ||
    input.experienceYears < 0 ||
    input.experienceYears > 60
  ) {
    errors.experienceYears = 'Experience must be a whole number between 0 and 60 years.'
  }
  if (
    Number.isNaN(input.dailyRateInr) ||
    !Number.isInteger(input.dailyRateInr) ||
    input.dailyRateInr < 200 ||
    input.dailyRateInr > 25000
  ) {
    errors.dailyRateInr = 'Enter a whole-rupee daily rate between ₹200 and ₹25,000.'
  }
  if (input.city.trim().length < 2) {
    errors.city = 'City is required.'
  }
  if (input.locality.trim().length < 2) {
    errors.locality = 'Locality is required.'
  }
  if (input.languages.length === 0) {
    errors.languages = 'Select at least 1 spoken language.'
  }

  return errors
}

export function validateCustomerProfileUpdate(
  input: CustomerProfileUpdateInput
): FieldErrors<keyof CustomerProfileUpdateInput> {
  const errors: FieldErrors<keyof CustomerProfileUpdateInput> = {}

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.'
  }
  if (!isValidIndianMobile(input.mobile)) {
    errors.mobile = 'Enter a valid 10-digit Indian mobile number starting with 6–9.'
  }
  if (input.city.trim().length < 2) {
    errors.city = 'City is required.'
  }
  if (input.locality.trim().length < 2) {
    errors.locality = 'Locality is required.'
  }

  return errors
}

export function validatePortfolioItem(
  input: PortfolioHighlight
): FieldErrors<keyof PortfolioHighlight> {
  const errors: FieldErrors<keyof PortfolioHighlight> = {}

  if (input.title.trim().length < 3) {
    errors.title = 'Enter a project title (at least 3 characters).'
  }
  if (input.location.trim().length < 2) {
    errors.location = 'Enter the project city or locality.'
  }
  if (input.duration.trim().length < 2) {
    errors.duration = 'Enter the duration (e.g. 5 Days).'
  }
  if (input.summary.trim().length < 10) {
    errors.summary = 'Add a brief summary of at least 10 characters.'
  }

  return errors
}

export function validateJobCreation(
  input: CreateJobInput
): FieldErrors<keyof CreateJobInput> {
  const errors: FieldErrors<keyof CreateJobInput> = {}

  if (input.title.trim().length < 4) {
    errors.title = 'Enter a clear job title (at least 4 characters).'
  }
  if (!input.categoryId) {
    errors.categoryId = 'Select the required trade category.'
  }
  if (input.description.trim().length < 15) {
    errors.description = 'Describe the work scope in at least 15 characters.'
  }
  if (input.city.trim().length < 2) {
    errors.city = 'Enter the job city.'
  }
  if (input.locality.trim().length < 2) {
    errors.locality = 'Enter the site locality.'
  }
  if (
    Number.isNaN(input.budgetInr) ||
    !Number.isInteger(input.budgetInr) ||
    input.budgetInr < 200 ||
    input.budgetInr > 5000000
  ) {
    errors.budgetInr = 'Enter a whole-rupee budget between ₹200 and ₹50,00,000.'
  }
  if (input.durationLabel.trim().length < 2) {
    errors.durationLabel = 'Specify estimated duration (e.g. 3 Days).'
  }

  return errors
}

export function validateJobApplication(
  input: CreateApplicationInput
): FieldErrors<keyof CreateApplicationInput> {
  const errors: FieldErrors<keyof CreateApplicationInput> = {}

  if (input.coverNote.trim().length < 10) {
    errors.coverNote = 'Write a short cover note (at least 10 characters) describing your relevant experience.'
  }
  if (
    Number.isNaN(input.proposedRateInr) ||
    !Number.isInteger(input.proposedRateInr) ||
    input.proposedRateInr < 200 ||
    input.proposedRateInr > 5000000
  ) {
    errors.proposedRateInr = 'Enter a whole-rupee proposed rate between ₹200 and ₹50,00,000.'
  }

  return errors
}

export function validateReviewInput(
  input: CreateReviewInput
): FieldErrors<keyof CreateReviewInput> {
  const errors: FieldErrors<keyof CreateReviewInput> = {}

  if (input.rating < 1 || input.rating > 5) {
    errors.rating = 'Select a rating between 1 and 5 stars.'
  }
  if (input.comment.trim().length < 5) {
    errors.comment = 'Write at least 5 characters in your review.'
  }

  return errors
}
