import { NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { isAdminRequest } from '@/lib/admin-auth'
import { buildWinnerEmail, createGmailMailer } from '@/lib/mailer'
import type { Application, Round } from '@/lib/types'

// 단건 재발송 — 이미 발송된(notified) 신청자에게도 안내 메일을 다시 보낸다.
export async function POST(request: Request) {
  if (!(await isAdminRequest())) return NextResponse.json({ ok: false }, { status: 401 })

  const { application_id } = (await request.json()) as { application_id?: string }
  if (!application_id) {
    return NextResponse.json({ ok: false, error: 'missing_id' }, { status: 400 })
  }

  const supabase = getServiceClient()
  const { data: app } = await supabase
    .from('applications').select('*').eq('id', application_id).single<Application>()
  if (!app) return NextResponse.json({ ok: false, error: 'no_application' }, { status: 404 })

  const { data: round } = await supabase
    .from('rounds').select('*').eq('id', app.round_id).single<Round>()
  if (!round) return NextResponse.json({ ok: false, error: 'no_round' }, { status: 404 })

  const mailer = createGmailMailer()
  try {
    await mailer.send(app.email, buildWinnerEmail(round, app.nickname))
    await supabase.from('applications').update({ status: 'notified' }).eq('id', app.id)
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false, error: 'send_failed' }, { status: 500 })
  }
}
