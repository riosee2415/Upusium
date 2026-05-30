import { describe, it, expect } from 'vitest'
import { buildWinnerEmail } from './mailer'
import type { Round } from './types'

const round: Round = {
  id: '1', name: 'Upusium #3',
  event_date: '2026-06-10T11:00:00Z', location: '서울 성수동 어딘가',
  capacity: 6, deadline: '2026-06-05T15:00:00Z',
  is_active: true, created_at: '2026-05-30T00:00:00Z',
}

describe('buildWinnerEmail', () => {
  it('includes nickname, round name, and location', () => {
    const mail = buildWinnerEmail(round, '우푸')
    expect(mail.subject).toContain('Upusium #3')
    expect(mail.html).toContain('우푸')
    expect(mail.html).toContain('서울 성수동 어딘가')
  })
  it('handles missing location gracefully', () => {
    const mail = buildWinnerEmail({ ...round, location: null }, '우푸')
    expect(mail.html).toContain('별도 안내')  // 장소 미정 시 표시 문구
  })
})

describe('buildWinnerEmail HTML escaping', () => {
  it('escapes HTML in nickname', () => {
    const mail = buildWinnerEmail(round, '<script>alert(1)</script>')
    expect(mail.html).not.toContain('<script>alert(1)</script>')
    expect(mail.html).toContain('&lt;script&gt;')
  })
  it('escapes HTML in location', () => {
    const mail = buildWinnerEmail({ ...round, location: '<b>성수 & 한남</b>' }, '우푸')
    expect(mail.html).not.toContain('<b>성수 & 한남</b>')
    expect(mail.html).toContain('&lt;b&gt;')
    expect(mail.html).toContain('&amp;')
  })
  it('escapes HTML in round name (body)', () => {
    const mail = buildWinnerEmail({ ...round, name: 'Upusium <#3>' }, '우푸')
    expect(mail.html).toContain('&lt;#3&gt;')
  })
})
