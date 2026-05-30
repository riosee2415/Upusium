import { describe, it, expect } from 'vitest'
import { drawWinners } from './lottery'

describe('drawWinners', () => {
  it('selects exactly capacity ids', () => {
    const ids = ['a', 'b', 'c', 'd', 'e']
    const winners = drawWinners(ids, 3, () => 0)
    expect(winners).toHaveLength(3)
  })

  it('returns all when capacity >= pool size', () => {
    const ids = ['a', 'b']
    const winners = drawWinners(ids, 5, () => 0)
    expect(winners.sort()).toEqual(['a', 'b'])
  })

  it('returns no duplicates', () => {
    const ids = ['a', 'b', 'c', 'd']
    const winners = drawWinners(ids, 3, mockSequence([0.9, 0.1, 0.5]))
    expect(new Set(winners).size).toBe(winners.length)
  })

  it('returns empty for empty pool', () => {
    expect(drawWinners([], 3, () => 0)).toEqual([])
  })

  it('only returns ids from the input pool', () => {
    const ids = ['a', 'b', 'c']
    const winners = drawWinners(ids, 2, mockSequence([0.3, 0.7]))
    winners.forEach((w) => expect(ids).toContain(w))
  })
})

// 호출마다 다음 값을 반환하는 결정적 난수
function mockSequence(values: number[]): () => number {
  let i = 0
  return () => values[i++ % values.length]
}
