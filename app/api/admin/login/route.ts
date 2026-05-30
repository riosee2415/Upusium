import { NextResponse } from 'next/server'
import { createSessionToken, ADMIN_COOKIE } from '@/lib/admin-auth'

export async function POST(request: Request) {
  const { password } = (await request.json()) as { password?: string }
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) {
    return NextResponse.json({ ok: false, error: 'server_misconfig' }, { status: 500 })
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
