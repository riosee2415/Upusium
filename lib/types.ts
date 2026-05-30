export type ApplicationStatus = 'pending' | 'selected' | 'notified'

export interface Round {
  id: string
  name: string
  event_date: string | null   // ISO timestamp
  location: string | null
  capacity: number
  deadline: string            // ISO timestamp
  is_active: boolean
  created_at: string
}

export interface Application {
  id: string
  round_id: string
  email: string
  nickname: string
  job: string | null
  food_restriction: string | null
  reason: string
  status: ApplicationStatus
  created_at: string
}

// 신청 폼이 클라이언트에서 보내는 입력 (서버 검증 전)
export interface ApplyInput {
  email: string
  nickname: string
  job?: string
  food_restriction?: string
  reason: string
  consent: boolean
  website?: string  // honeypot — 사람은 비워둠
}
