import { describe, it, expect } from 'vitest'
import { createSessionToken, verifySessionToken } from './admin-auth'

describe('admin session token', () => {
  const secret = 'test-secret'
  it('verifies a freshly created token', () => {
    const token = createSessionToken(secret)
    expect(verifySessionToken(token, secret)).toBe(true)
  })
  it('rejects a tampered token', () => {
    const token = createSessionToken(secret)
    expect(verifySessionToken(token + 'x', secret)).toBe(false)
  })
  it('rejects token signed with a different secret', () => {
    const token = createSessionToken(secret)
    expect(verifySessionToken(token, 'other-secret')).toBe(false)
  })
  it('rejects empty/garbage token', () => {
    expect(verifySessionToken('', secret)).toBe(false)
    expect(verifySessionToken('garbage', secret)).toBe(false)
  })
})
