import { describe, it, expect } from 'vitest'
import { isClosed } from './deadline'

describe('isClosed', () => {
  it('open before deadline', () => {
    expect(isClosed('2026-06-01T12:00:00Z', new Date('2026-06-01T11:59:00Z'))).toBe(false)
  })
  it('closed after deadline', () => {
    expect(isClosed('2026-06-01T12:00:00Z', new Date('2026-06-01T12:00:01Z'))).toBe(true)
  })
  it('closed exactly at deadline', () => {
    expect(isClosed('2026-06-01T12:00:00Z', new Date('2026-06-01T12:00:00Z'))).toBe(true)
  })
})
