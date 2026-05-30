import { describe, it, expect } from 'vitest'
import { isBot } from './spam'

describe('isBot', () => {
  it('human leaves honeypot empty', () => {
    expect(isBot('')).toBe(false)
    expect(isBot(undefined)).toBe(false)
  })
  it('bot fills honeypot', () => {
    expect(isBot('http://spam.example')).toBe(true)
  })
  it('whitespace-only counts as empty', () => {
    expect(isBot('   ')).toBe(false)
  })
})
