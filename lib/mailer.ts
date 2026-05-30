import nodemailer from 'nodemailer'
import type { Round } from './types'

export interface EmailContent {
  subject: string
  html: string
}

export interface Mailer {
  send(to: string, content: EmailContent): Promise<void>
}

// 순수 함수: 당첨 메일 본문 생성
export function buildWinnerEmail(round: Round, nickname: string): EmailContent {
  const location = round.location ?? '별도 안내 예정'
  const date = round.event_date
    ? new Date(round.event_date).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })
    : '별도 안내 예정'
  return {
    subject: `[${round.name}] 저녁 식사에 초대합니다`,
    html: `
      <div style="font-family:serif;max-width:520px;margin:0 auto;line-height:1.7">
        <h1 style="font-weight:400">${round.name}</h1>
        <p>${nickname}님, 이번 ${round.name} 저녁 식사에 초대합니다.</p>
        <p><strong>일시</strong> · ${date}</p>
        <p><strong>장소</strong> · ${location}</p>
        <p>함께 나눌 저녁을 기대하겠습니다.</p>
      </div>`,
  }
}

// Nodemailer + Gmail SMTP 구현체 (서버 전용)
export function createGmailMailer(): Mailer {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  })
  return {
    async send(to, content) {
      await transporter.sendMail({
        from: process.env.GMAIL_USER,
        to,
        subject: content.subject,
        html: content.html,
      })
    },
  }
}
