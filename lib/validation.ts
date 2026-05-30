import type { ApplyInput } from './types'

export interface ValidationResult {
  valid: boolean
  errors: string[]
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateApply(input: ApplyInput): ValidationResult {
  const errors: string[] = []
  if (!EMAIL_RE.test(input.email ?? '')) errors.push('email')
  if (!input.nickname || input.nickname.trim().length === 0) errors.push('nickname')
  if (!input.reason || input.reason.trim().length === 0) errors.push('reason')
  if (input.consent !== true) errors.push('consent')
  return { valid: errors.length === 0, errors }
}
