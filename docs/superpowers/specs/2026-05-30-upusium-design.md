# Upusium (우푸지움) — 설계 문서

작성일: 2026-05-30

## 1. 개요

주기적으로 열리는 저녁 식사 모임 **Upusium**의 신청을 공개 폼으로 받고, 운영자가
비밀번호로 보호된 `/vote` 페이지에서 **회차별 정원만큼 랜덤 추첨**한 뒤 당첨자에게
이메일을 보내는 Next.js 웹 앱. Vercel로 배포한다.

이름: **Upusium** — 운영자 닉네임 "우푸(Upu)" + 고대 그리스의 향연 *Symposium*
(함께 먹고 마시며 토론하는 자리)을 합친 고유명사. 한글 표기 "우푸지움".

## 2. 목표와 비목표

**목표**
- 누구나 접근하는 공개 신청 폼 (이메일 + 참여 이유 + 부가 항목)
- 회차(라운드) 단위 운영 — 여러 회차를 앱 안에서 생성·관리, 지난 회차 데이터 보존
- 운영자 전용 `/vote`: 비밀번호 게이트 → 회차 관리 + 랜덤 추첨 + 당첨 메일 발송
- 에디토리얼 클래식 톤의, 분위기 있는 미니멀 랜딩

**비목표 (현재 버전에서 제외)**
- 당첨자 RSVP(참석 재확인) 흐름
- 신청 접수 확인 메일 / 미당첨 안내 메일
- 결제, 대기열, 소셜 로그인
- 전용 메일 서비스(Resend 등) — 규모가 커지면 그때 검토

## 3. 기술 스택

| 영역 | 선택 |
|---|---|
| 프레임워크 | Next.js (App Router) + TypeScript |
| 스타일 | Tailwind CSS + shadcn/ui |
| 데이터 | Supabase (Postgres) |
| 메일 | Nodemailer + Gmail SMTP (앱 비밀번호) |
| 배포 | Vercel |
| 테스트 | Vitest (핵심 로직 단위 테스트) |

## 4. 페이지 / 라우트

| 경로 | 설명 |
|---|---|
| `/` | 랜딩 + 신청 폼. 분위기 중심 카피, 활성 회차의 마감일·정원만 살짝 노출. 마감/회차 없음 시 대기 상태 표시 |
| `/vote` | 비밀번호 게이트 → 운영자 대시보드 |
| `POST /api/apply` | 신청 제출 (서버 검증) |
| `POST /api/admin/login` | 운영자 비밀번호 검증 → 세션 쿠키 |
| `GET/POST/PATCH /api/admin/rounds` | 회차 조회·생성·편집·활성화 |
| `GET /api/admin/applications` | 활성/지정 회차 신청자 목록 |
| `POST /api/admin/draw-and-notify` | 랜덤 추첨 + 당첨 메일 발송 (원클릭) |

## 5. 데이터 모델 (Supabase / Postgres)

```sql
-- 회차
create table rounds (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,                 -- 예: "Upusium #3"
  event_date  timestamptz,                   -- 모임 일시
  location    text,                          -- 장소 (당첨 메일에만 노출)
  capacity    integer not null,              -- 회차별 당첨 인원
  deadline    timestamptz not null,          -- 신청 마감 (KST 기준 비교)
  is_active   boolean not null default false,
  created_at  timestamptz not null default now()
);

-- 신청
create table applications (
  id               uuid primary key default gen_random_uuid(),
  round_id         uuid not null references rounds(id) on delete cascade,
  email            text not null,
  nickname         text not null,
  job              text,                      -- 업무/직군
  food_restriction text,                      -- 못먹는 음식
  reason           text not null,             -- 참여하고 싶은 이유
  status           text not null default 'pending',  -- pending | selected | notified
  created_at       timestamptz not null default now(),
  unique (round_id, email)                    -- 회차당 이메일 1회 제한
);
```

상태 전이: `pending` → (추첨) → `selected` → (메일 성공) → `notified`.
메일 발송에 실패한 당첨자는 `selected`에 머물러, 재발송 시 대상이 된다.

## 6. 신청 폼

필드:
- 이메일 (필수)
- 닉네임 (필수)
- 업무/직군 (선택)
- 못먹는 음식 (선택)
- 참여하고 싶은 이유 (필수, 긴 텍스트)
- 개인정보 수집·이용 동의 (필수 체크박스)
- honeypot 숨은 필드 (사람에겐 안 보임; 채워지면 봇으로 간주해 무시)

서버 검증 순서 (`/api/apply`):
1. honeypot 비어 있는지 → 채워졌으면 조용히 성공 응답(봇에 단서 안 줌)
2. 활성 회차 존재 확인
3. 마감일(KST) 이전인지 확인
4. 필수 필드 + 동의 확인
5. `unique(round_id, email)` 위반 시 "이미 신청하셨습니다" 안내
6. 저장 → 화면에 "신청 완료" 확정 메시지 (접수 메일 없음)

## 7. 운영자 대시보드 (`/vote`)

- **인증**: `.env`의 `ADMIN_PASSWORD` 입력 → 서버에서 검증 후 httpOnly 세션 쿠키 발급.
  미들웨어(또는 서버 컴포넌트 가드)로 `/vote` 및 `/api/admin/*` 보호.
- **회차 관리**: 목록 / 생성 / 편집(이름·일시·장소·**정원**·마감일) / 활성화 토글.
  활성 회차는 한 번에 하나.
- **신청자 조회**: 선택한 회차의 신청자 목록 — 이메일·닉네임·직군·못먹는음식·참여이유·상태.
- **추첨 + 발송 (원클릭)**:
  - "추첨 후 발송" 버튼 → **확인 다이얼로그** ("N명에게 당첨 메일을 발송합니다")
  - 확인 시: 해당 회차 `pending` 중 `capacity`명 랜덤 선택 → `selected` →
    각자에게 당첨 메일 순차 발송 → 성공분 `notified`
  - 결과 요약 표시 (성공 X명 / 실패 Y명). 실패가 있으면 같은 버튼으로 **재발송**하면
    아직 `selected`인 사람에게만 다시 발송.

## 8. 메일 (Nodemailer + Gmail SMTP)

- 당첨 안내 메일만 발송. 본문에 모임 이름·일시·**장소**·닉네임 호칭 포함.
- 발송은 회차 정원(수~수십 명) 기준 **순차 처리**.
- 제약 (확인됨): Gmail 일일 약 500통 한도, Vercel 서버리스 함수 타임아웃(기본 10초).
  현재 규모에서는 순차 발송으로 충분. 초과 시 전용 서비스로 이전 검토.

## 9. 보안

- 운영자 비밀번호·Supabase service role 키·Gmail 자격증명은 모두 서버 환경변수.
- DB 쓰기/메일 발송은 전부 서버 API route에서만. service role 키는 클라이언트 노출 금지.
- `/vote` 세션 쿠키는 httpOnly + secure.

## 10. 환경변수 (`.env`)

```
NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_PASSWORD=
GMAIL_USER=
GMAIL_APP_PASSWORD=
```

## 11. 디자인 방향 (에디토리얼 클래식)

세리프 헤드라인(예: Instrument Serif / Playfair Display 계열) + 산세리프 본문,
넉넉한 여백, 잡지 표지 같은 절제된 레이아웃, 차분한 색. 랜딩은 분위기 우선이되
"○월 ○일 마감 / N석 한정" 정도만 살짝 노출. 구체 시안은 구현 단계에서 브라우저
목업으로 비교·확정한다.

## 12. 타임존

마감일 비교는 **KST(Asia/Seoul)** 기준으로 처리한다.

## 13. 테스트

핵심 로직에 단위 테스트:
- 랜덤 추첨: 정원만큼 선택, pending만 대상, 정원 초과/미만 경계
- 회차당 이메일 중복 방지
- 마감일(KST) 경계 판정
- honeypot 채워졌을 때 무시
