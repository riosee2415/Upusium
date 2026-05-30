import { getServiceClient } from '@/lib/supabase'
import { isClosed } from '@/lib/deadline'
import type { Round } from '@/lib/types'
import ApplyForm from './apply-form'
import Reveal from './_components/Reveal'
import SpotlightCard from './_components/SpotlightCard'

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
    round = null
  }

  const closed = round ? isClosed(round.deadline) : true
  const open = Boolean(round) && !closed

  return (
    <div className="flex min-h-full flex-col">
      {/* Top bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 sm:px-10">
        <span className="rise text-lg font-extrabold tracking-tight text-fg">
          Upusium
        </span>
        <span className="rise label" style={{ animationDelay: '0.1s' }}>
          저녁 모임
        </span>
      </header>

      {/* Hero */}
      <section className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 lg:grid-cols-2 lg:gap-14 lg:py-16">
        <div className="order-2 lg:order-1">
          <p className="rise label text-accent" style={{ animationDelay: '0.1s' }}>
            주기적인 사적 저녁 모임
          </p>
          <h1
            className="rise mt-5 text-[clamp(2.6rem,6vw,4.2rem)] font-extrabold leading-[1.1] tracking-tight text-balance text-fg [word-break:keep-all]"
            style={{ animationDelay: '0.18s' }}
          >
            저녁을 함께 나누는{' '}
            <span className="bg-gradient-to-r from-[#9bb8ff] to-[#3b5bdb] bg-clip-text text-transparent">
              사적인 식탁
            </span>
          </h1>
          <p
            className="rise mt-6 max-w-md text-lg leading-relaxed text-muted"
            style={{ animationDelay: '0.26s' }}
          >
            잘 차린 음식과 더 잘 차린 대화 사이, 낯선 이들이 모여 한
            번의 저녁을 함께 짓습니다. 자리는 추첨으로 정합니다.
          </p>

          {open && round ? (
            <div
              className="rise mt-9 flex flex-col gap-6"
              style={{ animationDelay: '0.34s' }}
            >
              <div className="glass inline-flex w-fit flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4">
                <div>
                  <dt className="label">신청 마감</dt>
                  <dd className="mt-1 text-base font-semibold tabular-nums text-fg">
                    {formatKST(round.deadline)}
                    <span className="ml-1.5 text-xs font-medium text-faint">
                      KST
                    </span>
                  </dd>
                </div>
                <div className="h-9 w-px bg-line" />
                <div>
                  <dt className="label">정원</dt>
                  <dd className="mt-1 text-base font-semibold text-fg">
                    {round.capacity}석 한정
                  </dd>
                </div>
              </div>
              <a href="#apply" className="btn w-fit">
                신청하러 가기
                <span aria-hidden="true">→</span>
              </a>
            </div>
          ) : (
            <div
              className="rise glass mt-9 w-fit px-6 py-5"
              style={{ animationDelay: '0.34s' }}
            >
              <p className="text-base font-semibold text-fg">
                다음 회차를 준비하고 있습니다.
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                새 저녁이 정해지면 마감일과 정원을 이곳에 안내하겠습니다.
              </p>
            </div>
          )}
        </div>

        {/* Hero image — glass-framed, pointer spotlight */}
        <div
          className="rise order-1 lg:order-2"
          style={{ animationDelay: '0.2s' }}
        >
          <SpotlightCard className="glass-strong overflow-hidden rounded-[1.5rem] p-2">
            <div className="overflow-hidden rounded-[1.1rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero.png"
                alt="촛불을 켠 저녁 식탁에 차려진 음식과 와인"
                className="aspect-[3/2] w-full object-cover"
              />
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* Apply */}
      {open && (
        <section id="apply" className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-10 lg:py-24">
          <Reveal>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="label text-accent">신청서</p>
                <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-fg">
                  자리에 초대받기
                </h2>
                <p className="mt-4 max-w-xs text-base leading-relaxed text-muted">
                  아래 항목을 채워 보내주세요. 추첨 결과는 마감 이후
                  이메일로만 안내드립니다.
                </p>
                <div className="mt-8 hidden overflow-hidden rounded-2xl border border-line lg:block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/detail.png"
                    alt="식탁에서 음식을 나누는 손길"
                    className="aspect-square w-full object-cover"
                  />
                </div>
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
      <footer className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8 sm:px-10">
        <span className="text-sm font-bold text-fg">Upusium</span>
        <span className="text-sm text-faint">한 회차에 한 번, 진심으로.</span>
      </footer>
    </div>
  )
}
