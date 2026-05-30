import { createHmac, timingSafeEqual } from 'crypto'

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

export const ADMIN_COOKIE = 'upusium_admin'
