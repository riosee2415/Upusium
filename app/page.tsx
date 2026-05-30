import { getServiceClient } from '@/lib/supabase'
import { isClosed } from '@/lib/deadline'
import type { Round } from '@/lib/types'
import ApplyForm from './apply-form'
import Tilt3D from './_components/Tilt3D'
import Parallax from './_components/Parallax'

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
    d: '자랑이 아니라 질문에서 시작하는 대화. 각자가 현장에서 부딪힌 문제와 그 너머의 관점을, 정답 없이 솔직하게 겹쳐 놓습니다. AI·AX를 바라보는 서로 다른 좌표가 만나는 순간, 생각의 해상도가 한 단계 높아집니다.',
  },
  {
    k: '사람',
    t: '다음 시대의 동료',
    d: '업계도 직함도 회사도 다르지만, 같은 방향을 바라보는 사람들. 한 번의 저녁이 끝난 뒤에도 이어지는, 느슨하지만 단단한 관계의 출발점입니다. 다음 시대를 함께 통과할 동료를 이곳에서 만납니다.',
  },
  {
    k: '시간',
    t: '온전히 함께한 한 끼',
    d: '효율로 환산되지 않는, 오롯이 함께 있는 시간. 마주 앉아 천천히 먹고 마시며 나누는 대화 속에서, 평소라면 스쳐 지나갔을 생각들이 비로소 제자리를 찾습니다.',
  },
]

const STEPS = [
  {
    n: '01',
    t: '신청',
    d: '이름 대신 닉네임으로, 짧은 신청서를 남깁니다. 화려한 자기소개보다 어떤 마음으로 이 자리를 찾았는지가 중요합니다.',
  },
  {
    n: '02',
    t: '마감',
    d: '회차마다 정해진 시각에 신청이 조용히 닫힙니다. 마감 이후의 신청은 다음 회차로 넘어갑니다.',
  },
  {
    n: '03',
    t: '선정',
    d: '한정된 좌석에 맞춰 신청자 가운데에서 선정합니다. 정해진 공식은 없지만, 세션의 균형과 다양성을 함께 살핍니다.',
  },
  {
    n: '04',
    t: '안내',
    d: '결과는 이메일로만, 한 분 한 분께 직접 전해 드립니다. 장소와 시간은 선정되신 분께 따로 안내드립니다.',
  },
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

  const dateValue = (iso: string) => (
    <span className="tabular-nums">
      {formatKST(iso)}
      <span className="ml-1.5 text-xs font-medium text-faint">KST</span>
    </span>
  )

  const stats: { label: string; value: React.ReactNode }[] = round
    ? [
        { label: '신청 마감', value: dateValue(round.deadline) },
        ...(round.event_date
          ? [{ label: '진행 일시', value: dateValue(round.event_date) }]
          : []),
        ...(round.location
          ? [{ label: '장소', value: round.location }]
          : []),
        { label: '한정 좌석', value: `${round.capacity}석` },
      ]
    : []

  return (
    <div className="flex min-h-full flex-col">
      {/* Top bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-7 sm:px-10">
        <span className="text-lg font-extrabold tracking-tight text-fg">
          Upusium
        </span>
        <span className="label">Private Gathering</span>
      </header>

      {/* Hero */}
      <section className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-12 px-6 py-12 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <Parallax speed={0.5} rot={0.4} depth={0.4} fade={0.5} className="order-2 lg:order-1">
          <p className="label text-accent">AI · AX 시대를 여는 세션</p>
          <h1 className="mt-6 text-[clamp(2.7rem,6.2vw,4.6rem)] font-extrabold leading-[1.06] tracking-tight text-balance text-fg [word-break:keep-all]">
            다음 시대는{' '}
            <span className="glow bg-gradient-to-r from-[#aee9ff] via-[#7aa2ff] to-[#9b7bff] bg-clip-text text-transparent">
              작은 세션
            </span>
            에서 시작된다
          </h1>
          <div className="mt-7 max-w-md space-y-4 text-lg leading-relaxed text-muted [word-break:keep-all]">
            <p>
              AI와 AX가 산업의 문법을 다시 쓰는 지금, 진짜 변화는 모델이나
              도구가 아니라 그것을 다루는 사람들 사이에서 일어납니다. 같은
              질문을 품은 이들이 마주 앉아 생각을 겹쳐 놓을 때, 혼자서는 닿지
              못할 곳까지 나아가게 됩니다.
            </p>
            <p>
              Upusium은 바로 그 순간을 위해 차린 비공개 세션입니다. 거대한
              컨퍼런스도, 화려한 키노트도 아닙니다. 한 끼의 식사와 한 잔의 커피
              사이, 격식을 덜어낸 자리에서 다음 시대를 함께 만들어 갈 사람들이
              조용히 연결됩니다.
            </p>
          </div>

          {open && round ? (
            <div className="mt-10 flex flex-col gap-6">
              <div className="glass w-fit overflow-hidden">
                <dl className="grid grid-cols-1 gap-px bg-line sm:grid-cols-2">
                  {stats.map((s, i) => {
                    const spanLast =
                      stats.length % 2 === 1 && i === stats.length - 1
                    return (
                      <div
                        key={s.label}
                        className={
                          'bg-bg/40 px-6 py-4 backdrop-blur-sm sm:px-7 sm:py-5 ' +
                          (spanLast ? 'sm:col-span-2' : '')
                        }
                      >
                        <dt className="label">{s.label}</dt>
                        <dd className="mt-2 text-base font-semibold text-fg [word-break:keep-all]">
                          {s.value}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              </div>
              <a href="#apply" className="btn w-fit">
                이번 회차 신청하기
                <span aria-hidden="true">→</span>
              </a>
            </div>
          ) : (
            <div className="glass mt-10 w-fit px-6 py-5">
              <p className="text-base font-semibold text-fg">
                다음 세션을 준비하고 있습니다.
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                새 회차가 열리면 마감과 좌석을 이곳에 안내드립니다.
              </p>
            </div>
          )}
        </Parallax>

        {/* Hero image — deepest parallax layer */}
        <Parallax speed={1.7} depth={1.3} rot={1} className="order-1 lg:order-2">
          <div className="hud-frame">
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
            <div className="mt-3 flex items-center justify-between">
              <span className="tech">REFRACTION / PRISM-01</span>
              <span className="tech tech-dim">λ 380–740nm</span>
            </div>
          </div>
        </Parallax>
      </section>

      {/* 01 — 약속 / Manifesto */}
      <Section id="why" idx="01 — 약속" tag="// MANIFESTO">
        <div className="grid grid-cols-1 gap-x-16 gap-y-8 lg:grid-cols-[0.8fr_1.2fr]">
          <Parallax speed={1.1} rot={1.1} depth={0.8}>
            <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)] font-extrabold leading-[1.12] tracking-tight text-fg [word-break:keep-all]">
              이 자리는 하나의 약속에서 시작되었습니다.
            </h2>
          </Parallax>
          <Parallax speed={0.5} rot={0.5} depth={0.5} fade={0.6}>
            <div className="max-w-xl space-y-5 text-lg leading-relaxed text-muted [word-break:keep-all]">
              <p>
                함께 길을 만들어 온 분들에게, 언젠가 제대로 된 식사 한 끼를
                대접하겠다고 약속한 적이 있습니다. 고마움을 말로만 전하기엔
                부족했고, 그 마음은 시간이 지날수록 오히려 더 또렷해졌습니다.
              </p>
              <p>
                하지만 수천 명을 한자리에 모실 수는 없었습니다. 그래서 세션은
                작게 유지하기로 했습니다. 한 번에 모두를 부르는 대신, 회차를
                거듭하며 한 분 한 분과 마주 앉는 방식을 택했습니다. 작은
                자리여야만 가능한 밀도가 있다고 믿기 때문입니다.
              </p>
              <p>
                거창한 강연도, 무거운 발표도 준비하지 않습니다. 한 끼의 식사와
                한 잔의 커피 사이에서 오가는, 가볍지만 오래 남는 대화. 그리고
                다음 시대를 함께 만들어 갈 사람들과의 연결. Upusium이 지키려는
                약속은 그 두 가지, 그것으로 충분합니다.
              </p>
            </div>
          </Parallax>
        </div>
      </Section>

      {/* 02 — 나누는 것 */}
      <Section id="share" idx="02 — 나누는 것" tag="// WHAT WE SHARE">
        <Parallax speed={0.7} rot={0.6} fade={0.6}>
          <div className="max-w-2xl">
            <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)] font-extrabold leading-[1.12] tracking-tight text-fg [word-break:keep-all]">
              이 자리에서 나누는 것
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted [word-break:keep-all]">
              무대도 슬라이드도 없습니다. 대신, 매 회차마다 세 가지를 깊이
              나눕니다. 이 셋이 겹쳐질 때 비로소 세션은 하나의 장면이 됩니다.
            </p>
          </div>
        </Parallax>
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {SHARES.map((s, i) => (
            <Parallax
              key={s.k}
              speed={0.7 + i * 0.55}
              depth={0.9}
              rot={0.9}
              fade={0.7}
            >
              <div className="glass spotlight flex h-full flex-col p-7">
                <div className="flex items-center justify-between">
                  <span className="label text-accent">{s.k}</span>
                  <span className="tech tech-dim">0{i + 1} / 03</span>
                </div>
                <h3 className="mt-5 text-xl font-bold leading-snug text-fg [word-break:keep-all]">
                  {s.t}
                </h3>
                <p className="mt-3 text-[0.97rem] leading-relaxed text-muted [word-break:keep-all]">
                  {s.d}
                </p>
              </div>
            </Parallax>
          ))}
        </div>
      </Section>

      {/* 03 — 초대 / Who it's for */}
      <Section id="who" idx="03 — 초대" tag="// WHO IT'S FOR">
        <div className="grid grid-cols-1 items-center gap-x-16 gap-y-10 lg:grid-cols-[1.1fr_0.9fr]">
          <Parallax speed={0.55} rot={0.5} depth={0.5} fade={0.6}>
            <div className="max-w-xl">
              <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)] font-extrabold leading-[1.12] tracking-tight text-fg [word-break:keep-all]">
                업종도, 직함도 묻지 않습니다.
              </h2>
              <div className="mt-7 space-y-4 text-lg leading-relaxed text-muted [word-break:keep-all]">
                <p>
                  스타트업의 창업자든, 큰 조직에서 변화를 밀어붙이는 실무자든,
                  이제 막 첫 발을 뗀 사람이든 상관없습니다. 화려한 이력이나
                  직함은 이 자리에서 아무것도 증명하지 못합니다.
                </p>
                <p>
                  Upusium이 찾는 단 하나의 조건은 — AI·AX 시대를 구경하는
                  사람이 아니라,{' '}
                  <span className="text-fg">함께 이끌어 가려는 마음과 열정</span>
                  입니다. 질문이 많고, 관점이 분명하며, 다음을 직접 만들려는
                  사람. 그렇다면 이 자리는 당신을 위한 것입니다.
                </p>
              </div>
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
          </Parallax>
          <Parallax speed={1.7} depth={1.3} rot={1}>
            <div className="hud-frame">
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
              <div className="mt-3 flex items-center justify-between">
                <span className="tech">APERTURE / f1.2</span>
                <span className="tech tech-dim">FOCUS · LOCKED</span>
              </div>
            </div>
          </Parallax>
        </div>
      </Section>

      {/* 04 — 과정 / How selection works */}
      <Section id="how" idx="04 — 과정" tag="// PROCESS">
        <Parallax speed={0.7} rot={0.6} fade={0.6}>
          <div className="max-w-2xl">
            <h2 className="text-[clamp(1.9rem,3.4vw,2.8rem)] font-extrabold leading-[1.12] tracking-tight text-fg [word-break:keep-all]">
              어떻게 함께하게 되나요
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted [word-break:keep-all]">
              과정은 단순하고 조용합니다. 네 단계를 거쳐, 한 번의 세션이
              완성됩니다.
            </p>
          </div>
        </Parallax>
        <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-[10px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <Parallax key={s.n} speed={0.5 + i * 0.4} rot={0.7} depth={0.7} fade={0.7}>
              <div className="flex h-full flex-col bg-bg/70 p-7 backdrop-blur-sm">
                <span className="idx">{s.n}</span>
                <h3 className="mt-6 text-lg font-bold text-fg">{s.t}</h3>
                <p className="mt-2.5 text-[0.92rem] leading-relaxed text-muted [word-break:keep-all]">
                  {s.d}
                </p>
              </div>
            </Parallax>
          ))}
        </div>
      </Section>

      {/* 05 — 호스트 / Host */}
      <Section id="host" idx="05 — 호스트" tag="// HOST">
        <div className="grid grid-cols-1 items-center gap-x-16 gap-y-10 lg:grid-cols-[0.9fr_1.1fr]">
          <Parallax speed={1.7} depth={1.3} rot={1} className="lg:order-last">
            <div className="hud-frame">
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
              <div className="mt-3 flex items-center justify-between">
                <span className="tech">SIGNAL / SINGLE-SOURCE</span>
                <span className="tech tech-dim">UpuLab</span>
              </div>
            </div>
          </Parallax>
          <Parallax speed={0.55} rot={0.5} depth={0.5} fade={0.6}>
            <div className="max-w-xl">
              <span className="label text-accent">Host</span>
              <p className="mt-4 text-[clamp(1.9rem,3.2vw,2.6rem)] font-extrabold tracking-tight text-fg">
                윤상호
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-base font-medium text-muted">
                <span className="text-fg">Trus Group CAIO</span>
                <span className="text-faint">·</span>
                <span>UpuLab 운영</span>
                <span className="text-faint">·</span>
                <span>AI/AX Builder</span>
              </p>
              <blockquote className="glow mt-7 text-[clamp(1.6rem,3vw,2.4rem)] font-extrabold leading-[1.2] tracking-tight text-fg [word-break:keep-all]">
                “기술보다 사람이 먼저 다음 시대를 만든다.”
              </blockquote>
              <div className="mt-7 space-y-4 text-lg leading-relaxed text-muted [word-break:keep-all]">
                <p>
                  오랫동안 AI와 AX의 최전선에서 일하며, 가장 빠르게 움직이는 건
                  늘 기술이지만 가장 멀리 가는 건 결국 사람이라는 걸
                  배웠습니다. 뛰어난 모델도, 정교한 시스템도, 그것을 끝까지
                  밀고 가는 사람들의 연결 없이는 오래가지 못합니다.
                </p>
                <p>
                  UpuLab을 운영하며 같은 시대를 여는 사람들을 만나 왔고,
                  Upusium은 그 만남을 가장 사적인 형태로 이어가려는 시도입니다.
                  한 번에 한 세션씩, 다음 시대를 함께 만들어 갈 사람들을
                  초대합니다.
                </p>
              </div>
            </div>
          </Parallax>
        </div>
      </Section>

      {/* Apply */}
      {open && (
        <section
          id="apply"
          className="mx-auto w-full max-w-6xl px-6 py-24 sm:px-10 lg:py-32"
        >
          <Parallax speed={0.5} rot={0.5} fade={0.6}>
            <div className="mb-12 flex items-center gap-4">
              <span className="idx optical-ring">06 — 신청</span>
              <span className="hr flex-1" />
              <span className="tech tech-dim hidden sm:inline">// APPLY</span>
            </div>
          </Parallax>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <Parallax speed={0.6} rot={0.5} depth={0.5} fade={0.6} className="lg:col-span-4">
              <h2 className="text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.1] tracking-tight text-fg [word-break:keep-all]">
                세션에 합류하기
              </h2>
              <p className="mt-6 max-w-xs text-base leading-relaxed text-muted [word-break:keep-all]">
                아래 항목을 채워 보내주세요. 긴 자기소개는 필요하지 않습니다.
                어떤 대화를 기대하는지, 어떤 마음으로 이 자리를 찾았는지면
                충분합니다. 결과는 마감 이후 이메일로만 조용히 안내드립니다.
              </p>
            </Parallax>
            {/* 폼은 입력 중 안정성을 위해 페이드 없이 약한 모션만 */}
            <Parallax speed={0.25} rot={0.2} depth={0.25} fade={0} blur={0} className="lg:col-span-8">
              <div className="glass-strong p-7 sm:p-9">
                <ApplyForm />
              </div>
            </Parallax>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="mx-auto mt-8 flex w-full max-w-6xl flex-col gap-3 border-t border-line px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <span className="text-sm font-bold text-fg">
          Upusium · 다음 시대를 여는 세션
        </span>
        <span className="tech tech-dim">한 회차에 한 번, 진심으로.</span>
      </footer>
    </div>
  )
}

/* 색션 셸 — 회전 광학 링 + 인덱스 + 테크 태그 (헤더도 연속 패럴랙스) */
function Section({
  id,
  idx,
  tag,
  children,
}: {
  id: string
  idx: string
  tag: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      className="mx-auto w-full max-w-6xl px-6 py-24 sm:px-10 lg:py-32"
    >
      <Parallax speed={0.8} rot={0.7} fade={0.5}>
        <div className="mb-12 flex items-center gap-4">
          <span className="idx optical-ring">{idx}</span>
          <span className="hr flex-1" />
          <span className="tech tech-dim hidden sm:inline">{tag}</span>
        </div>
      </Parallax>
      {children}
    </section>
  )
}
