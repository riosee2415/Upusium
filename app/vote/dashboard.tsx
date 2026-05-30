'use client'
import { useEffect, useState } from 'react'
import type { Round, Application } from '@/lib/types'

function formatKST(iso: string | null): string {
  if (!iso) return '—'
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

const STATUS_LABEL: Record<Application['status'], string> = {
  pending: '대기',
  selected: '당첨',
  notified: '발송됨',
}

export default function Dashboard() {
  const [rounds, setRounds] = useState<Round[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [apps, setApps] = useState<Application[]>([])
  const [result, setResult] = useState<string>('')

  async function loadRounds() {
    const r = await fetch('/api/admin/rounds').then((x) => x.json())
    setRounds(r.rounds ?? [])
  }
  useEffect(() => {
    loadRounds()
  }, [])

  async function loadApps(roundId: string) {
    setSelectedId(roundId)
    const r = await fetch(`/api/admin/applications?round_id=${roundId}`).then(
      (x) => x.json()
    )
    setApps(r.applications ?? [])
  }

  async function createRound(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    await fetch('/api/admin/rounds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        capacity: Number(data.capacity),
        deadline: new Date(data.deadline as string).toISOString(),
        event_date: data.event_date
          ? new Date(data.event_date as string).toISOString()
          : null,
        location: data.location || null,
      }),
    })
    form.reset()
    await loadRounds()
  }

  async function activate(id: string) {
    await fetch('/api/admin/rounds', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, is_active: true }),
    })
    await loadRounds()
  }

  async function drawAndNotify(round: Round) {
    if (
      !confirm(
        `${round.name}: 정원 ${round.capacity}명을 추첨해 당첨 메일을 발송합니다. 진행할까요?`
      )
    )
      return
    setResult('발송 중…')
    const r = await fetch('/api/admin/draw-and-notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ round_id: round.id }),
    }).then((x) => x.json())
    setResult(`총 ${r.total}명 · 성공 ${r.sent} · 실패 ${r.failed?.length ?? 0}`)
    if (selectedId === round.id) loadApps(round.id)
  }

  const selectedRound = rounds.find((r) => r.id === selectedId) ?? null

  return (
    <main className="relative mx-auto flex w-full max-w-[72rem] flex-1 flex-col px-6 sm:px-10 lg:px-16">
      {/* Masthead */}
      <header className="rise flex items-center justify-between gap-4 border-b-2 border-double pt-10 pb-4 rule">
        <span className="kicker text-[0.7rem] text-claret">우 푸 지 움</span>
        <span className="kicker text-[0.62rem] text-ink-faint">
          운영실 · 편집 데스크
        </span>
      </header>

      <h1 className="rise font-display mt-10 text-[clamp(2.2rem,6vw,3.2rem)] font-light leading-[0.98] tracking-[-0.02em] text-ink">
        회차 <span className="italic text-claret">대장</span>
      </h1>

      <div className="grid flex-1 grid-cols-1 gap-14 py-12 lg:grid-cols-12">
        {/* Create round — ledger entry */}
        <section className="lg:col-span-5">
          <p className="kicker text-[0.62rem] text-claret">새 회차 짓기</p>
          <form
            onSubmit={createRound}
            className="mt-6 space-y-7 border-t-2 border-double pt-7 rule"
          >
            <DeskField label="회차 이름" required>
              <input
                type="text"
                name="name"
                required
                placeholder="예) 5월의 긴 식탁"
                className="field-line w-full pb-2 text-lg"
              />
            </DeskField>

            <div className="grid grid-cols-2 gap-x-6 gap-y-7">
              <DeskField label="정원" required>
                <input
                  type="number"
                  name="capacity"
                  required
                  min={1}
                  placeholder="12"
                  className="field-line w-full pb-2 text-lg tabular-nums"
                />
              </DeskField>
              <DeskField label="장소" hint="선택">
                <input
                  type="text"
                  name="location"
                  placeholder="비워두기 가능"
                  className="field-line w-full pb-2 text-lg"
                />
              </DeskField>
            </div>

            <DeskField label="신청 마감" hint="KST" required>
              <input
                type="datetime-local"
                name="deadline"
                required
                className="field-line w-full pb-2 text-base tabular-nums"
              />
            </DeskField>

            <DeskField label="모임 일시" hint="선택 · KST">
              <input
                type="datetime-local"
                name="event_date"
                className="field-line w-full pb-2 text-base tabular-nums"
              />
            </DeskField>

            <button
              type="submit"
              className="btn-press group inline-flex items-center gap-3 border border-ink bg-ink px-8 py-3.5 text-paper"
            >
              <span className="kicker text-[0.7rem]">회차 추가</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </button>
          </form>
        </section>

        {/* Rounds list — running order */}
        <section className="lg:col-span-7">
          <div className="flex items-baseline justify-between gap-3">
            <p className="kicker text-[0.62rem] text-claret">회차 목록</p>
            <span className="text-xs italic text-ink-faint">
              {rounds.length}개 기록
            </span>
          </div>

          {result && (
            <p
              role="status"
              className="mt-5 border-l-2 border-gold bg-paper-deep/40 py-2 pl-4 text-sm italic text-ink"
            >
              {result}
            </p>
          )}

          <ul className="mt-6 border-t-2 border-double rule">
            {rounds.length === 0 && (
              <li className="py-8 text-sm italic text-ink-faint">
                아직 회차가 없습니다. 왼쪽에서 첫 회차를 지어보세요.
              </li>
            )}
            {rounds.map((round) => (
              <li
                key={round.id}
                className="flex flex-col gap-4 border-b py-6 rule sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-display text-2xl font-light leading-tight text-ink">
                      {round.name}
                    </h3>
                    {round.is_active && (
                      <span className="kicker shrink-0 border border-claret px-2 py-0.5 text-[0.55rem] text-claret">
                        활성
                      </span>
                    )}
                  </div>
                  <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-soft">
                    <span>
                      <span className="text-ink-faint">정원 </span>
                      <span className="font-display text-claret">
                        {round.capacity}
                      </span>
                      석
                    </span>
                    <span className="tabular-nums">
                      <span className="text-ink-faint">마감 </span>
                      {formatKST(round.deadline)}
                    </span>
                    {round.location && (
                      <span>
                        <span className="text-ink-faint">장소 </span>
                        {round.location}
                      </span>
                    )}
                  </dl>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2">
                  {!round.is_active && (
                    <DeskAction onClick={() => activate(round.id)}>
                      활성화
                    </DeskAction>
                  )}
                  <DeskAction onClick={() => loadApps(round.id)}>
                    신청자 보기
                  </DeskAction>
                  <DeskAction
                    onClick={() => drawAndNotify(round)}
                    accent
                  >
                    추첨 후 발송
                  </DeskAction>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Applicants table */}
      {selectedId && (
        <section className="rise border-t-2 border-double pb-24 pt-10 rule">
          <div className="flex items-baseline justify-between gap-3">
            <p className="kicker text-[0.62rem] text-claret">신청자</p>
            <span className="text-sm italic text-ink-soft">
              {selectedRound ? selectedRound.name + ' · ' : ''}
              {apps.length}명
            </span>
          </div>

          {apps.length === 0 ? (
            <p className="mt-6 text-sm italic text-ink-faint">
              아직 신청자가 없습니다.
            </p>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-double rule">
                    <Th>닉네임</Th>
                    <Th>이메일</Th>
                    <Th>직군</Th>
                    <Th>못 먹는 음식</Th>
                    <Th>이유</Th>
                    <Th>상태</Th>
                  </tr>
                </thead>
                <tbody>
                  {apps.map((a) => (
                    <tr key={a.id} className="border-b align-top rule">
                      <Td>
                        <span className="font-display text-base text-ink">
                          {a.nickname}
                        </span>
                      </Td>
                      <Td>
                        <span className="text-ink-soft">{a.email}</span>
                      </Td>
                      <Td>{a.job || <Dash />}</Td>
                      <Td>{a.food_restriction || <Dash />}</Td>
                      <Td>
                        <span className="block max-w-xs leading-relaxed text-ink-soft">
                          {a.reason}
                        </span>
                      </Td>
                      <Td>
                        <span
                          className={
                            'kicker text-[0.55rem] ' +
                            (a.status === 'pending'
                              ? 'text-ink-faint'
                              : 'text-claret')
                          }
                        >
                          {STATUS_LABEL[a.status]}
                        </span>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <footer className="mt-auto flex items-center justify-between border-t pb-10 pt-4 rule">
        <span className="kicker text-[0.6rem] text-ink-faint">Upusium</span>
        <span className="text-xs italic text-ink-faint">운영실</span>
      </footer>
    </main>
  )
}

function DeskField({
  label,
  hint,
  required,
  children,
}: {
  label: string
  hint?: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-3 flex items-baseline justify-between gap-3">
        <span className="kicker text-[0.6rem] text-ink">
          {label}
          {required && <span className="text-claret"> *</span>}
        </span>
        {hint && <span className="text-xs italic text-ink-faint">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

function DeskAction({
  children,
  onClick,
  accent,
}: {
  children: React.ReactNode
  onClick: () => void
  accent?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        'kicker btn-press border-b pb-0.5 text-[0.62rem] transition-colors ' +
        (accent
          ? 'border-claret text-claret hover:text-ink hover:border-ink'
          : 'border-rule text-ink-soft hover:text-claret hover:border-claret')
      }
    >
      {children}
    </button>
  )
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="kicker px-3 py-3 text-[0.58rem] font-medium text-ink-faint first:pl-0">
      {children}
    </th>
  )
}

function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-3 py-4 first:pl-0">{children}</td>
}

function Dash() {
  return <span className="text-ink-faint">—</span>
}
