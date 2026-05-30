import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE } from './admin-cookie'

const PAYLOAD = 'admin'

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex')
}

// 토큰 형식: "<payload>.<hmac>"
export function createSessionToken(secret: string): string {
  return `${PAYLOAD}.${sign(PAYLOAD, secret)}`
}

export function verifySessionToken(token: string, secret: string): boolean {
  if (!token || !token.includes('.')) return false
  const [payload, sig] = token.split('.')
  if (payload !== PAYLOAD || !sig) return false
  const expected = sign(payload, secret)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export { ADMIN_COOKIE }

// 각 admin route 시작에서 호출. 서명 검증 실패 시 false.
export async function isAdminRequest(): Promise<boolean> {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) return false
  const store = await cookies()
  const token = store.get(ADMIN_COOKIE)?.value
  return !!token && verifySessionToken(token, secret)
}
