import { NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { isAdminRequest } from '@/lib/admin-auth'
import { drawWinners } from '@/lib/lottery'
import { buildWinnerEmail, createGmailMailer } from '@/lib/mailer'
import type { Application, Round } from '@/lib/types'

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return NextResponse.json({ ok: false }, { status: 401 })

  const { round_id } = (await request.json()) as { round_id: string }
  const supabase = getServiceClient()

  const { data: round } = await supabase
    .from('rounds').select('*').eq('id', round_id).single<Round>()
  if (!round) return NextResponse.json({ ok: false, error: 'no_round' }, { status: 404 })

  // 재발송: 아직 selected(미발송)인 사람이 있으면 추첨을 건너뛴다
  const { data: alreadySelected } = await supabase
    .from('applications').select('*')
    .eq('round_id', round_id).eq('status', 'selected')
    .returns<Application[]>()

  let winners: Application[] = alreadySelected ?? []

  if (winners.length === 0) {
    const { data: pending } = await supabase
      .from('applications').select('*')
      .eq('round_id', round_id).eq('status', 'pending')
      .returns<Application[]>()
    const pool = pending ?? []
    const winnerIds = drawWinners(pool.map((a) => a.id), round.capacity)
    if (winnerIds.length > 0) {
      await supabase.from('applications')
        .update({ status: 'selected' }).in('id', winnerIds)
    }
    winners = pool.filter((a) => winnerIds.includes(a.id))
  }

  // 메일 발송 (순차). 성공분만 notified.
  const mailer = createGmailMailer()
  let sent = 0
  const failed: string[] = []
  for (const w of winners) {
    try {
      await mailer.send(w.email, buildWinnerEmail(round, w.nickname))
      await supabase.from('applications').update({ status: 'notified' }).eq('id', w.id)
      sent++
    } catch {
      failed.push(w.email)
    }
  }

  return NextResponse.json({ ok: true, total: winners.length, sent, failed })
}
