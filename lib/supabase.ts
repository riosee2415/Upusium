import { createClient } from '@supabase/supabase-js'

// 서버 전용. Supabase secret 키(sb_secret_…, 구 service_role)를 사용하므로 절대 클라이언트 번들에 import 금지.
export function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url || !key) throw new Error('Supabase env vars are not set')
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
