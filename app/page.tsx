import { getServiceClient } from '@/lib/supabase'
import { isClosed } from '@/lib/deadline'
import type { Round } from '@/lib/types'
import ApplyForm from './apply-form'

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
    // env 미설정/네트워크 등 — 랜딩은 "다음 회차 준비" 상태로 폴백
    round = null
  }

  const closed = round ? isClosed(round.deadline) : true
  const open = Boolean(round) && !closed

  return (
    <main className="relative mx-auto flex w-full max-w-[68rem] flex-1 flex-col px-6 sm:px-10 lg:px-16">
      {/* Masthead */}
      <header className="rise flex items-center justify-between gap-4 border-b-2 border-double pt-10 pb-4 rule">
        <span className="kicker text-[0.7rem] text-claret">우 푸 지 움</span>
        <span className="kicker text-[0.62rem] text-ink-faint">
          저녁 모임 · 비정기 간행
        </span>
      </header>

      {/* Hero — magazine cover */}
      <section className="relative grid flex-1 grid-cols-1 items-end gap-12 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-7">
          <p
            className="rise kicker text-[0.72rem] text-ink-faint"
            style={{ animationDelay: '0.05s' }}
          >
            An Evening, Set for Twelve
          </p>
          <h1
            className="rise font-display mt-5 text-[clamp(3.4rem,11vw,7.5rem)] font-light leading-[0.92] tracking-[-0.02em] text-ink"
            style={{ animationDelay: '0.12s' }}
          >
            Upus<span className="text-claret">ium</span>
          </h1>
          <p
            className="rise mt-7 max-w-md text-lg leading-relaxed text-ink-soft"
            style={{ animationDelay: '0.22s' }}
          >
            긴 식탁과 느린 저녁. 잘 차린 음식과 더 잘 차린 대화 사이,
            <span className="font-display italic"> 낯선 이들</span>이 모여
            한 회차를 함께 짓습니다. 자리는 추첨으로 정합니다.
          </p>
        </div>

        {/* Colophon — details ledger */}
        <aside
          className="rise lg:col-span-5 lg:pb-2"
          style={{ animationDelay: '0.32s' }}
        >
          <div className="border-t-2 border-double pt-5 rule">
            {open && round ? (
              <dl className="space-y-4">
                <div className="flex items-baseline justify-between gap-6">
                  <dt className="kicker text-[0.62rem] text-ink-faint">회차</dt>
                  <dd className="font-display text-right text-lg text-ink">
                    {round.name}
                  </dd>
                </div>
                <div className="h-px w-full bg-rule/60" />
                <div className="flex items-baseline justify-between gap-6">
                  <dt className="kicker text-[0.62rem] text-ink-faint">
                    신청 마감
                  </dt>
                  <dd className="text-right text-base text-ink-soft tabular-nums">
                    {formatKST(round.deadline)}
                    <span className="ml-1 text-xs text-ink-faint">KST</span>
                  </dd>
                </div>
                <div className="h-px w-full bg-rule/60" />
                <div className="flex items-baseline justify-between gap-6">
                  <dt className="kicker text-[0.62rem] text-ink-faint">정원</dt>
                  <dd className="text-right text-base text-ink-soft">
                    <span className="font-display text-2xl text-claret">
                      {round.capacity}
                    </span>{' '}
                    석
                  </dd>
                </div>
              </dl>
            ) : (
              <div className="space-y-2">
                <p className="kicker text-[0.62rem] text-ink-faint">
                  현재 모집
                </p>
                <p className="font-display text-2xl leading-snug text-ink">
                  다음 회차를 준비하고 있습니다.
                </p>
                <p className="text-sm leading-relaxed text-ink-soft">
                  새 저녁이 정해지면 이 자리에 마감일과 정원을 펼쳐
                  두겠습니다. 곧 다시 찾아주세요.
                </p>
              </div>
            )}
          </div>
        </aside>
      </section>

      {/* Reply card — application form */}
      {open && (
        <section
          id="apply"
          className="rise border-t-2 border-double pb-24 pt-14 rule"
          style={{ animationDelay: '0.42s' }}
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="kicker text-[0.62rem] text-claret">신청서</p>
              <h2 className="font-display mt-3 text-4xl font-light leading-tight tracking-tight text-ink">
                자리에<br />
                <span className="italic">초대받기</span>
              </h2>
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-soft">
                아래 항목을 채워 보내주세요. 추첨 결과는 마감 이후
                이메일로만 안내드립니다.
              </p>
            </div>
            <div className="lg:col-span-8">
              <ApplyForm />
            </div>
          </div>
        </section>
      )}

      {/* Footer rule */}
      <footer className="mt-auto flex items-center justify-between border-t pb-10 pt-4 rule">
        <span className="kicker text-[0.6rem] text-ink-faint">
          Upusium
        </span>
        <span className="text-xs italic text-ink-faint">
          한 회차에 한 번, 진심으로.
        </span>
      </footer>
    </main>
  )
}
