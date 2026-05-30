# Upusium (우푸지움)

주기적 저녁 모임의 신청·추첨·당첨 메일 발송 웹앱.

## 설정 및 배포

초기 설정과 Vercel 배포 방법은 **[docs/SETUP.md](docs/SETUP.md)** 를 참고한다.

## 주요 명령

```bash
npm run dev    # 로컬 개발 서버 (http://localhost:3000)
npm test       # 단위 테스트 실행
npm run build  # 프로덕션 빌드
```

## 기술 스택

- Next.js (App Router) + TypeScript
- Tailwind CSS v4 + shadcn/ui
- Supabase (PostgreSQL)
- Nodemailer + Gmail SMTP
- Vitest
