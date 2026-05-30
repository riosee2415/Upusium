import { NextRequest, NextResponse } from 'next/server'
import { ADMIN_COOKIE } from '@/lib/admin-auth'

export const config = {
  matcher: ['/api/admin/:path*'],
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === '/api/admin/login') return NextResponse.next()
  const cookie = request.cookies.get(ADMIN_COOKIE)
  if (!cookie) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
  }
  return NextResponse.next()
}
