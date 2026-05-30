import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { createSessionToken, ADMIN_COOKIE } from '@/lib/admin-auth'

// 타이밍 공격 방지용 상수시간 비교
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a)
  const bb = Buffer.from(b)
  if (ab.length !== bb.length) return false
  return timingSafeEqual(ab, bb)
}

export async function POST(request: Request) {
  const { password } = (await request.json()) as { password?: string }
  const expected = process.env.ADMIN_PASSWORD
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!expected || !secret) {
    return NextResponse.json({ ok: false, error: 'server_misconfig' }, { status: 500 })
  }
  if (typeof password !== 'string' || !safeEqual(password, expected)) {
    // 무차별 대입 완화: 실패 시 지연
    await new Promise((r) => setTimeout(r, 600))
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  const res = NextResponse.json({ ok: true })
  res.cookies.set(ADMIN_COOKIE, createSessionToken(secret), {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8, // 8시간
  })
  return res
}
