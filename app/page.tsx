import { getServiceClient } from '@/lib/supabase'
import { isClosed } from '@/lib/deadline'
import type { Round } from '@/lib/types'
import ApplyForm from './apply-form'
import Reveal from './_components/Reveal'
import Tilt3D from './_components/Tilt3D'

export const dynamic = 'force-dynamic'

function formatKST(iso: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso))
}

const SHARES = [
  {
    k: '지식',
    t: '가볍지만 깊은 대화',
    d: '자랑이 아니라 질문에서 시작하는, AI·AX 시대를 향한 관점의 교환.',
  },
  {
    k: '사람',
    t: '다음 시대의 동료',
    d: '업계도 직함도 다르지만, 같은 방향을 바라보는 이들과의 연결.',
  },
  {
    k: '시간',
    t: '격식 없는 한 끼',
    d: '무대도 슬라이드도 없이, 마주 앉아 함께하는 저녁과 커피.',
  },
]

const STEPS = [
  { n: '01', t: '신청', d: '이름 대신 닉네임으로, 짧은 신청서를 보냅니다.' },
  { n: '02', t: '마감', d: '회차마다 정해진 시각에 신청이 조용히 닫힙니다.' },
  { n: '03', t: '선정', d: '한정된 자리에 맞춰, 신청자 가운데에서 선정합니다.' },
  { n: '04', t: '안내', d: '결과는 이메일로만, 한 분 한 분께 전해 드립니다.' },
]

export default async function Home() {
  let round: Round | null = null
  try {
    const supabase = getServiceClient()
    const { data } = await supabase
      .from('rounds')
      .select('*')
      .eq('is_active', true)
      .maybeSingle<Round>()
    round = data ?? null
  } catch {
    round = null
  }

  const closed = round ? isClosed(round.deadline) : true
  const open = Boolean(round) && !closed

  return (
    <div className="flex min-h-full flex-col">
      {/* Top bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-7 sm:px-10">
        <span className="rise text-lg font-extrabold tracking-tight text-fg">
          Upusium
        </span>
        <span className="rise label" style={{ animationDelay: '0.1s' }}>
          Private Gathering
        </span>
      </header>

      {/* Hero */}
      <section className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-12 px-6 py-12 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <div className="order-2 lg:order-1">
          <p className="rise label text-accent" style={{ animationDelay: '0.1s' }}>
            AI · AX 시대를 여는 테이블
          </p>
          <h1
            className="rise mt-6 text-[clamp(2.7rem,6.2vw,4.6rem)] font-extrabold leading-[1.06] tracking-tight text-balance text-fg [word-break:keep-all]"
            style={{ animationDelay: '0.18s' }}
          >
            다음 시대는{' '}
            <span className="bg-gradient-to-r from-[#9bb8ff] to-[#3b5bdb] bg-clip-text text-transparent">
              작은 테이블
            </span>
            에서 시작된다
          </h1>
          <p
            className="rise mt-7 max-w-md text-lg leading-relaxed text-muted"
            style={{ animationDelay: '0.26s' }}
          >
            AI와 AX가 모든 것을 바꾸는 지금, 가장 중요한 변화는 여전히
            사람과 사람 사이에서 일어납니다. Upusium은 그 변화를 이끌
            이들이 격식 없이 마주 앉는 비공개 테이블입니다.
          </p>

          {open && round ? (
            <div
              className="rise mt-10 flex flex-col gap-6"
              style={{ animationDelay: '0.34s' }}
            >
              <div className="glass inline-flex w-fit flex-wrap items-center gap-x-9 gap-y-3 px-6 py-4">
                <div>
                  <dt className="label">신청 마감</dt>
                  <dd className="mt-1.5 text-base font-semibold tabular-nums text-fg">
                    {formatKST(round.deadline)}
                    <span className="ml-1.5 text-xs font-medium text-faint">
                      KST
                    </span>
                  </dd>
                </div>
                <div className="h-9 w-px bg-line" />
                <div>
                  <dt className="label">한정 좌석</dt>
                  <dd className="mt-1.5 text-base font-semibold text-fg">
                    {round.capacity}석
                  </dd>
                </div>
              </div>
              <a href="#apply" className="btn w-fit">
                이번 회차 신청하기
                <span aria-hidden="true">→</span>
              </a>
            </div>
          ) : (
            <div
              className="rise glass mt-10 w-fit px-6 py-5"
              style={{ animationDelay: '0.34s' }}
            >
              <p className="text-base font-semibold text-fg">
                다음 테이블을 준비하고 있습니다.
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                새 회차가 열리면 마감과 좌석을 이곳에 안내드립니다.
              </p>
            </div>
          )}
        </div>

        {/* Hero image — prism light, glass-framed, pointer tilt */}
        <div
          className="rise order-1 lg:order-2"
          style={{ animationDelay: '0.2s' }}
        >
          <Tilt3D className="float glass-strong overflow-hidden rounded-[10px] p-2">
            <div className="overflow-hidden rounded-[6px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero.png"
                alt="어둠을 가르는 한 줄기 빛이 프리즘을 통과하며 굴절되는 추상 이미지"
                className="aspect-[3/2] w-full object-cover"
              />
            </div>
          </Tilt3D>
        </div>
      </section>

      {/* 01 — 약속 / Manifesto */}
      <Section id="why" idx="01 — 약속">
        <div className="grid grid-cols-1 gap-x-16 gap-y-8 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)] font-extrabold leading-[1.12] tracking-tight text-fg [word-break:keep-all]">
            이 테이블은 하나의 약속에서 시작되었습니다.
          </h2>
          <div className="max-w-xl space-y-5 text-lg leading-relaxed text-muted">
            <p>
              함께 길을 만들어 온 사람들에게, 언젠가 식사 한 끼를
              대접하겠다고 약속했습니다. 모두를 한자리에 모실 수는 없기에
              — 테이블은 작게 유지하고, 회차를 거듭하기로 했습니다.
            </p>
            <p>
              거창한 강연도, 무거운 발표도 아닙니다. 한 끼의 식사와 한 잔의
              커피 사이에서 오가는, 가볍지만 오래 남는 대화. 그리고 다음
              시대를 함께 만들어 갈 사람들과의 연결. Upusium이 지키려는 것은
              그 두 가지입니다.
            </p>
          </div>
        </div>
      </Section>

      {/* 02 — 나누는 것 */}
      <Section id="share" idx="02 — 나누는 것">
        <h2 className="max-w-2xl text-[clamp(1.9rem,3.4vw,2.8rem)] font-extrabold leading-[1.12] tracking-tight text-fg [word-break:keep-all]">
          테이블 위에서 나누는 것
        </h2>
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {SHARES.map((s) => (
            <div key={s.k} className="glass flex flex-col p-7">
              <span className="label text-accent">{s.k}</span>
              <h3 className="mt-5 text-xl font-bold leading-snug text-fg [word-break:keep-all]">
                {s.t}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-muted [word-break:keep-all]">
                {s.d}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* 03 — 초대 / Who it's for */}
      <Section id="who" idx="03 — 초대">
        <div className="grid grid-cols-1 items-center gap-x-16 gap-y-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-xl">
            <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)] font-extrabold leading-[1.12] tracking-tight text-fg [word-break:keep-all]">
              업종도, 직함도 묻지 않습니다.
            </h2>
            <p className="mt-7 text-lg leading-relaxed text-muted [word-break:keep-all]">
              스타트업의 창업자든, 큰 조직의 실무자든, 이제 막 첫 발을 뗀
              사람이든 상관없습니다. Upusium이 찾는 단 하나의 조건은 —
              <span className="text-fg">
                {' '}
                AI·AX 시대를 함께 이끌어 가려는 마음과 열정
              </span>
              입니다.
            </p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              {['관점을 가진 사람', '질문이 많은 사람', '다음을 만드는 사람'].map(
                (q) => (
                  <span
                    key={q}
                    className="rounded-md border border-line bg-white/[0.03] px-3.5 py-2 text-sm font-medium text-fg"
                  >
                    {q}
                  </span>
                )
              )}
            </div>
          </div>
          <Reveal>
            <Tilt3D className="glass-strong overflow-hidden rounded-[10px] p-2">
              <div className="overflow-hidden rounded-[6px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/aperture.png"
                  alt="한 줄기 빛을 모으는 광학 렌즈의 추상 이미지"
                  className="aspect-square w-full object-cover"
                />
              </div>
            </Tilt3D>
          </Reveal>
        </div>
      </Section>

      {/* 04 — 과정 / How selection works */}
      <Section id="how" idx="04 — 과정">
        <h2 className="max-w-2xl text-[clamp(1.9rem,3.4vw,2.8rem)] font-extrabold leading-[1.12] tracking-tight text-fg [word-break:keep-all]">
          어떻게 함께하게 되나요
        </h2>
        <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-[10px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="flex flex-col bg-bg/60 p-7 backdrop-blur-sm">
              <span className="idx">{s.n}</span>
              <h3 className="mt-6 text-lg font-bold text-fg">{s.t}</h3>
              <p className="mt-2.5 text-[0.95rem] leading-relaxed text-muted [word-break:keep-all]">
                {s.d}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* 05 — 호스트 / Host */}
      <Section id="host" idx="05 — 호스트">
        <div className="grid grid-cols-1 items-center gap-x-16 gap-y-10 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <Tilt3D className="glass-strong overflow-hidden rounded-[10px] p-2">
              <div className="overflow-hidden rounded-[6px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/host.png"
                  alt="어둠 속으로 내려오는 한 줄기 빛"
                  className="aspect-square w-full object-cover"
                />
              </div>
            </Tilt3D>
          </Reveal>
          <div className="max-w-xl lg:order-first">
            <span className="label text-accent">Host</span>
            <p className="mt-4 text-base font-semibold text-fg">
              AI/AX Builder · CAIO
            </p>
            <blockquote className="mt-7 text-[clamp(1.6rem,3vw,2.4rem)] font-extrabold leading-[1.2] tracking-tight text-fg [word-break:keep-all]">
              “기술보다 사람이 먼저 다음 시대를 만든다.”
            </blockquote>
            <p className="mt-7 text-lg leading-relaxed text-muted [word-break:keep-all]">
              UPU-LAB을 운영하며, 같은 시대를 여는 사람들을 주기적으로 한
              테이블에 모읍니다. Upusium은 그 약속을 이어가는, 가장 사적인
              방식입니다.
            </p>
          </div>
        </div>
      </Section>

      {/* Apply */}
      {open && (
        <section
          id="apply"
          className="mx-auto w-full max-w-6xl px-6 py-24 sm:px-10 lg:py-32"
        >
          <Reveal>
            <div className="mb-12 flex items-center gap-4">
              <span className="idx">06 — 신청</span>
              <span className="hr flex-1" />
            </div>
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-4">
                <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.1] tracking-tight text-fg [word-break:keep-all]">
                  테이블에 함께하기
                </h2>
                <p className="mt-6 max-w-xs text-base leading-relaxed text-muted [word-break:keep-all]">
                  아래 항목을 채워 보내주세요. 결과는 마감 이후 이메일로만
                  조용히 안내드립니다.
                </p>
              </div>
              <div className="lg:col-span-8">
                <div className="glass-strong p-7 sm:p-9">
                  <ApplyForm />
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* Footer */}
      <footer className="mx-auto mt-8 flex w-full max-w-6xl flex-col gap-2 border-t border-line px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <span className="text-sm font-bold text-fg">
          Upusium · 다음 시대를 여는 테이블
        </span>
        <span className="text-sm text-faint">한 회차에 한 번, 진심으로.</span>
      </footer>
    </div>
  )
}

/* 색션 셸 — 인덱스 넘버 + 헤어라인 + 스크롤 리빌 */
function Section({
  id,
  idx,
  children,
}: {
  id: string
  idx: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      className="mx-auto w-full max-w-6xl px-6 py-24 sm:px-10 lg:py-32"
    >
      <Reveal>
        <div className="mb-12 flex items-center gap-4">
          <span className="idx">{idx}</span>
          <span className="hr flex-1" />
        </div>
        {children}
      </Reveal>
    </section>
  )
}
