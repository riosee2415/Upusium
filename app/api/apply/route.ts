import { NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { validateApply } from '@/lib/validation'
import { isBot } from '@/lib/spam'
import { isClosed } from '@/lib/deadline'
import type { ApplyInput, Round } from '@/lib/types'

export async function POST(request: Request) {
  const input = (await request.json()) as ApplyInput

  // 봇이면 단서를 주지 않고 성공으로 응답
  if (isBot(input.website)) {
    return NextResponse.json({ ok: true })
  }

  const v = validateApply(input)
  if (!v.valid) {
    return NextResponse.json({ ok: false, errors: v.errors }, { status: 400 })
  }

  const supabase = getServiceClient()

  const { data: round } = await supabase
    .from('rounds')
    .select('*')
    .eq('is_active', true)
    .maybeSingle<Round>()

  if (!round) {
    return NextResponse.json({ ok: false, error: 'no_active_round' }, { status: 409 })
  }
  if (isClosed(round.deadline)) {
    return NextResponse.json({ ok: false, error: 'closed' }, { status: 409 })
  }

  const { error } = await supabase.from('applications').insert({
    round_id: round.id,
    email: input.email.trim(),
    nickname: input.nickname.trim(),
    job: input.job?.trim() || null,
    food_restriction: input.food_restriction?.trim() || null,
    reason: input.reason.trim(),
  })

  if (error) {
    // unique(round_id, email) 위반 = 중복 신청
    if (error.code === '23505') {
      return NextResponse.json({ ok: false, error: 'duplicate' }, { status: 409 })
    }
    return NextResponse.json({ ok: false, error: 'db_error' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
