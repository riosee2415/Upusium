# Upusium 설정 및 배포 가이드

## 1. Supabase 설정

1. [supabase.com](https://supabase.com)에 접속해 새 프로젝트를 생성한다.
2. 좌측 메뉴에서 **SQL Editor**를 열고 `supabase/schema.sql` 파일 전체 내용을 붙여넣은 뒤 **Run**을 클릭한다.
3. **Project Settings > API Keys**로 이동한다.
   - `Project URL` → `.env.local`의 `NEXT_PUBLIC_SUPABASE_URL`에 입력
   - **Secret key**(`sb_secret_…`, 구 `service_role`) → `SUPABASE_SECRET_KEY`에 입력 (서버 전용 권한 키 — 절대 외부에 노출하거나 `NEXT_PUBLIC_`로 두지 말 것)
   - > Publishable key(`sb_publishable_…`, 구 anon)는 클라이언트용이며 이 앱에서는 사용하지 않는다. 모든 DB 접근이 서버에서 Secret key로 이뤄진다(RLS 미사용).

## 2. Gmail 앱 비밀번호 설정

1. Google 계정 설정 → **보안** 탭으로 이동한다.
2. **2단계 인증**이 활성화되어 있지 않으면 먼저 활성화한다.
3. 검색창에 "앱 비밀번호"를 입력하거나 **보안 > 앱 비밀번호**로 이동한다.
4. 앱 이름을 임의로 지정(예: `upusium`)하고 **만들기**를 클릭한다.
5. 생성된 16자리 비밀번호를 `.env.local`에 입력한다.
   - `GMAIL_USER` → 발신에 사용할 Gmail 주소 (예: `yourname@gmail.com`)
   - `GMAIL_APP_PASSWORD` → 위에서 생성한 16자리 앱 비밀번호

## 3. Admin 환경변수 설정

- `ADMIN_PASSWORD`: 운영자 대시보드(`/vote`) 입장 시 사용할 비밀번호. 원하는 값으로 설정.
- `ADMIN_SESSION_SECRET`: 세션 쿠키 서명에 사용하는 긴 랜덤 문자열. 아래 중 하나로 생성한다.

**macOS / Linux / Git Bash:**
```bash
openssl rand -hex 32
```

**Windows (Node.js — 항상 사용 가능):**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

출력된 값을 `ADMIN_SESSION_SECRET`에 그대로 붙여넣는다.

## 4. 로컬 실행

```bash
# 1. 환경변수 파일 복사
cp .env.example .env.local   # macOS/Linux
copy .env.example .env.local  # Windows (PowerShell)

# 2. .env.local을 열어 위 섹션에서 수집한 값을 모두 채운다

# 3. 개발 서버 실행
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)으로 접속해 신청 폼을 확인한다.

## 5. 첫 회차 만들기

1. [http://localhost:3000/vote](http://localhost:3000/vote)에 접속한다.
2. `ADMIN_PASSWORD`로 설정한 비밀번호를 입력해 로그인한다.
3. **회차 생성** 버튼으로 새 회차를 추가한다.
4. 생성된 회차를 **활성화**한다. 활성 회차가 있어야 신청 폼이 정상 동작한다.

## 6. Vercel 배포

1. 작업 내용을 GitHub에 푸시한다.
2. [vercel.com](https://vercel.com)에서 **Add New Project**를 클릭하고 해당 GitHub 레포를 import한다.
3. **Environment Variables** 설정 화면에서 아래 6개 환경변수를 모두 등록한다.

   | 변수명 | 설명 |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
   | `SUPABASE_SECRET_KEY` | Supabase Secret key(`sb_secret_…`, 구 service_role) — 서버 전용 |
   | `ADMIN_PASSWORD` | 운영자 비밀번호 |
   | `ADMIN_SESSION_SECRET` | 세션 서명용 랜덤 문자열 |
   | `GMAIL_USER` | 발신 Gmail 주소 |
   | `GMAIL_APP_PASSWORD` | Gmail 앱 비밀번호 |

4. **Deploy**를 클릭한다.

> `secure` 쿠키 옵션은 HTTPS 환경에서만 전송된다. Vercel 배포 URL은 HTTPS이므로 세션 쿠키가 정상 동작한다.

## 7. 메일 수동 검증

1. 배포된 URL의 신청 폼에서 본인 이메일로 테스트 신청을 제출한다.
2. `/vote`에 로그인해 해당 신청자를 확인한다.
3. **추첨** 버튼을 클릭하고 당첨자에게 메일을 발송한다.
4. 본인 이메일 받은편지함에서 당첨 안내 메일 수신 여부를 확인한다. 스팸함도 확인한다.
