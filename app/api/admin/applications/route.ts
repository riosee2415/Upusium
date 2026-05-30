import { NextResponse } from 'next/server'
import { getServiceClient } from '@/lib/supabase'
import { isAdminRequest } from '@/lib/admin-auth'

export async function GET(request: Request) {
  if (!(await isAdminRequest())) return NextResponse.json({ ok: false }, { status: 401 })
  const roundId = new URL(request.url).searchParams.get('round_id')
  if (!roundId) return NextResponse.json({ ok: false, error: 'round_id required' }, { status: 400 })
  const supabase = getServiceClient()
  const { data } = await supabase
    .from('applications')
    .select('*')
    .eq('round_id', roundId)
    .order('created_at', { ascending: true })
  return NextResponse.json({ ok: true, applications: data ?? [] })
}
