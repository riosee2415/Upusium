import nodemailer from 'nodemailer'
import type { Round } from './types'

export interface EmailContent {
  subject: string
  html: string
}

export interface Mailer {
  send(to: string, content: EmailContent): Promise<void>
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// 순수 함수: 당첨 메일 본문 생성
export function buildWinnerEmail(round: Round, nickname: string): EmailContent {
  const location = escapeHtml(round.location ?? '별도 안내 예정')
  const safeNickname = escapeHtml(nickname)
  const safeName = escapeHtml(round.name)
  const date = round.event_date
    ? new Date(round.event_date).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })
    : '별도 안내 예정'
  const font =
    "-apple-system,'Apple SD Gothic Neo','Malgun Gothic','Segoe UI',Roboto,sans-serif"
  return {
    subject: `[${round.name}] 세션에 초대합니다`,
    html: `
<div style="margin:0;padding:0;background:#05060c;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#05060c;margin:0;padding:34px 16px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%;background:#0a0d18;border:1px solid rgba(120,150,255,0.18);border-radius:16px;font-family:${font};">
        <tr><td style="padding:40px 40px 0 40px;">
          <p style="margin:0 0 16px;font-size:11px;letter-spacing:3px;color:#5b86ff;font-weight:700;">PRIVATE GATHERING &middot; AI / AX</p>
          <div style="font-size:34px;font-weight:800;letter-spacing:2px;color:#eaf2ff;">UPUSIUM</div>
          <div style="height:2px;width:88px;margin:18px 0 0;background:#5b86ff;border-radius:2px;"></div>
        </td></tr>
        <tr><td style="padding:30px 40px 0 40px;">
          <h1 style="margin:0;font-size:24px;line-height:1.35;font-weight:800;color:#f2f5ff;word-break:keep-all;">${safeNickname}님, 초대합니다.</h1>
          <p style="margin:16px 0 0;font-size:15px;line-height:1.78;color:#aab3cc;word-break:keep-all;">
            이번 <strong style="color:#dfe6ff;">${safeName}</strong> 세션에 함께해 주세요. 한 끼의 식사와 한 잔의 커피 사이, 다음 시대를 함께 만들어 갈 사람들과 가볍지만 깊은 대화를 나누는 자리입니다.
          </p>
        </td></tr>
        <tr><td style="padding:26px 40px 0 40px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border:1px solid rgba(120,150,255,0.16);border-radius:12px;">
            <tr><td style="padding:18px 22px;">
              <p style="margin:0;font-size:10px;letter-spacing:2px;color:#6d7794;font-weight:700;text-transform:uppercase;">일시</p>
              <p style="margin:6px 0 0;font-size:15px;color:#eef2ff;font-weight:600;">${date} <span style="color:#6d7794;font-size:12px;font-weight:400;">KST</span></p>
            </td></tr>
            <tr><td style="padding:0 22px;"><div style="height:1px;background:rgba(120,150,255,0.14);"></div></td></tr>
            <tr><td style="padding:18px 22px;">
              <p style="margin:0;font-size:10px;letter-spacing:2px;color:#6d7794;font-weight:700;text-transform:uppercase;">장소</p>
              <p style="margin:6px 0 0;font-size:15px;color:#eef2ff;font-weight:600;">${location}</p>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:26px 40px 40px 40px;">
          <p style="margin:0;font-size:14px;line-height:1.7;color:#aab3cc;word-break:keep-all;">자리가 한정되어 있으니, 참석이 어려우시면 이 메일에 회신으로 알려 주세요. 함께 나눌 저녁을 기대하겠습니다.</p>
          <div style="height:1px;margin:26px 0 18px;background:rgba(120,150,255,0.12);"></div>
          <p style="margin:0;font-size:12px;color:#5b6276;">Upusium &middot; 다음 시대를 여는 세션</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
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
