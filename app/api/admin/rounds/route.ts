import { NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { isAdminRequest } from '@/lib/admin-auth'

async function guard() {
  return (await isAdminRequest())
    ? null
    : NextResponse.json({ ok: false }, { status: 401 })
}

export async function GET() {
  const denied = await guard(); if (denied) return denied
  const supabase = getServiceClient()
  const { data } = await supabase.from('rounds').select('*').order('created_at', { ascending: false })
  return NextResponse.json({ ok: true, rounds: data ?? [] })
}

export async function POST(request: Request) {
  const denied = await guard(); if (denied) return denied
  const body = await request.json()
  const supabase = getServiceClient()
  const { data, error } = await supabase.from('rounds').insert({
    name: body.name,
    event_date: body.event_date || null,
    location: body.location || null,
    capacity: body.capacity,
    deadline: body.deadline,
    is_active: false,
  }).select().single()
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true, round: data })
}

export async function PATCH(request: Request) {
  const denied = await guard(); if (denied) return denied
  const body = await request.json()
  const supabase = getServiceClient()

  // 활성화 요청이면 나머지를 모두 비활성화한 뒤 대상만 활성화
  if (body.is_active === true) {
    await supabase.from('rounds').update({ is_active: false }).neq('id', body.id)
  }

  const fields: Record<string, unknown> = {}
  for (const k of ['name', 'event_date', 'location', 'capacity', 'deadline', 'is_active']) {
    if (k in body) fields[k] = body[k]
  }
  const { data, error } = await supabase.from('rounds').update(fields).eq('id', body.id).select().single()
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true, round: data })
}

export async function DELETE(request: Request) {
  const denied = await guard(); if (denied) return denied
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ ok: false, error: 'missing_id' }, { status: 400 })
  const supabase = getServiceClient()
  // 해당 회차의 신청자를 먼저 삭제(FK)한 뒤 회차 삭제
  const { error: appErr } = await supabase.from('applications').delete().eq('round_id', id)
  if (appErr) return NextResponse.json({ ok: false, error: appErr.message }, { status: 400 })
  const { error } = await supabase.from('rounds').delete().eq('id', id)
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
