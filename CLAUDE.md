# CLAUDE.md — Upusium

주기적 저녁 모임 **Upusium**(우푸지움)의 신청·추첨·당첨 메일 발송 웹앱.

## 작업 규칙 (필독)

운영 규칙·실패 사례·효율 규칙은 **[rules.md](./rules.md)** 에 있다.
- rules.md는 **세션 시작 시 자동 주입**된다(SessionStart 훅). 매 세션 fresh하게 적용된다.
- **새로 배운 교훈은 작업 후 rules.md에 직접 추가**한다(실패·비효율·반복 실수). Stop 훅이 이를 상기시킨다.
- 형식·방법은 rules.md의 "5. 새 교훈 추가 방법" 참고.

## 무엇을 만드나

- 공개 신청 폼(이메일·닉네임·직군·못먹는음식·참여이유 + 개인정보 동의 + honeypot)
- `/vote`: 비밀번호 게이트 → 운영자 대시보드(회차 관리, 신청자 조회, 원클릭 추첨+발송)
- 당첨자에게 Gmail SMTP로 안내 메일

## 스택

- Next.js (App Router) + TypeScript, Tailwind v4 + shadcn/ui
- Supabase (Postgres) — service role 키는 서버 전용
- Nodemailer + Gmail SMTP
- Vitest (순수 로직 단위 테스트)
- Vercel 배포

## 핵심 명령

```bash
npm run dev      # 로컬 개발 서버
npm test         # 단위 테스트 (vitest run)
npm run build    # 프로덕션 빌드 (env 없이도 통과해야 함)
npx tsc --noEmit # 타입체크
```

## 문서 위치

- 설계 스펙: `docs/superpowers/specs/2026-05-30-upusium-design.md`
- 구현 계획: `docs/superpowers/plans/2026-05-30-upusium.md`
- 셋업/배포 가이드: `docs/SETUP.md` (구현 중 생성 예정)

## 환경변수 (`.env.local`, 커밋 금지)

`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`,
`ADMIN_SESSION_SECRET`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`
