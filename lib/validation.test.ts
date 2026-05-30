import { describe, it, expect } from 'vitest'
import { validateApply } from './validation'

const ok = {
  email: 'a@b.com',
  nickname: '우푸',
  reason: '대화가 좋아서',
  consent: true,
}

describe('validateApply', () => {
  it('accepts valid input', () => {
    expect(validateApply(ok).valid).toBe(true)
  })
  it('rejects invalid email', () => {
    const r = validateApply({ ...ok, email: 'not-an-email' })
    expect(r.valid).toBe(false)
    expect(r.errors).toContain('email')
  })
  it('rejects empty nickname', () => {
    expect(validateApply({ ...ok, nickname: '  ' }).errors).toContain('nickname')
  })
  it('rejects empty reason', () => {
    expect(validateApply({ ...ok, reason: '' }).errors).toContain('reason')
  })
  it('rejects missing consent', () => {
    expect(validateApply({ ...ok, consent: false }).errors).toContain('consent')
  })
})
