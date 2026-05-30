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

const STATUS_CLASS: Record<Application['status'], string> = {
  pending: 'bg-white/10 text-muted',
  selected: 'bg-accent/15 text-accent',
  notified: 'bg-accent text-white',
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

  async function deleteRound(round: Round) {
    if (
      !confirm(
        `‘${round.name}’ 회차를 삭제합니다.\n이 회차의 신청자 데이터도 함께 삭제되며, 되돌릴 수 없습니다.\n\n진행할까요?`
      )
    )
      return
    const r = await fetch(`/api/admin/rounds?id=${round.id}`, {
      method: 'DELETE',
    }).then((x) => x.json())
    if (!r.ok) {
      setResult(`삭제 실패: ${r.error ?? '알 수 없는 오류'}`)
      return
    }
    if (selectedId === round.id) {
      setSelectedId(null)
      setApps([])
    }
    setResult(`‘${round.name}’ 회차를 삭제했습니다.`)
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
    <div className="flex min-h-full flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between border-b border-line px-6 py-6 sm:px-10">
        <span className="text-lg font-extrabold tracking-tight text-fg">
          Upusium
        </span>
        <span className="label">운영실 · 편집 데스크</span>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 sm:px-10">
        <h1 className="rise text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">
          회차 관리
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Create round */}
          <section className="lg:col-span-5">
            <p className="label text-accent">새 회차 짓기</p>
            <form onSubmit={createRound} className="glass mt-4 space-y-5 p-6">
              <DeskField label="회차 이름" required>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="예) 5월의 긴 식탁"
                  className="field"
                />
              </DeskField>

              <div className="grid grid-cols-2 gap-4">
                <DeskField label="정원" required>
                  <input
                    type="number"
                    name="capacity"
                    required
                    min={1}
                    placeholder="6"
                    className="field tabular-nums"
                  />
                </DeskField>
                <DeskField label="장소" hint="선택">
                  <input
                    type="text"
                    name="location"
                    placeholder="비워둬도 됨"
                    className="field"
                  />
                </DeskField>
              </div>

              <DeskField label="신청 마감" hint="KST" required>
                <input
                  type="datetime-local"
                  name="deadline"
                  required
                  className="field tabular-nums"
                />
              </DeskField>

              <DeskField label="모임 일시" hint="선택 · KST">
                <input
                  type="datetime-local"
                  name="event_date"
                  className="field tabular-nums"
                />
              </DeskField>

              <button type="submit" className="btn w-full">
                회차 추가
                <span aria-hidden="true">→</span>
              </button>
            </form>
          </section>

          {/* Rounds list */}
          <section className="lg:col-span-7">
            <div className="flex items-baseline justify-between gap-3">
              <p className="label text-accent">회차 목록</p>
              <span className="text-sm text-faint">{rounds.length}개</span>
            </div>

            {result && (
              <p
                role="status"
                className="glass mt-4 px-4 py-3 text-sm font-semibold text-fg"
              >
                {result}
              </p>
            )}

            <ul className="mt-4 space-y-3">
              {rounds.length === 0 && (
                <li className="glass p-6 text-sm text-faint">
                  아직 회차가 없습니다. 왼쪽에서 첫 회차를 지어보세요.
                </li>
              )}
              {rounds.map((round) => (
                <li
                  key={round.id}
                  className={
                    'glass flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between ' +
                    (round.is_active
                      ? 'ring-1 ring-accent/60 shadow-[0_0_46px_-14px_rgba(91,134,255,0.7)]'
                      : '')
                  }
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold leading-tight text-fg">
                        {round.name}
                      </h3>
                      {round.is_active && (
                        <span className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-white">
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)] [animation:dotpulse_1.6s_ease-in-out_infinite]" />
                          Active
                        </span>
                      )}
                    </div>
                    <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                      <span>
                        <span className="text-faint">정원 </span>
                        <span className="font-bold text-fg">
                          {round.capacity}
                        </span>
                        석
                      </span>
                      <span className="tabular-nums">
                        <span className="text-faint">마감 </span>
                        {formatKST(round.deadline)}
                      </span>
                      {round.location && (
                        <span>
                          <span className="text-faint">장소 </span>
                          {round.location}
                        </span>
                      )}
                    </dl>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {!round.is_active && (
                      <button
                        type="button"
                        onClick={() => activate(round.id)}
                        className="btn-ghost"
                      >
                        활성화
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => loadApps(round.id)}
                      className="btn-ghost"
                    >
                      신청자 보기
                    </button>
                    <button
                      type="button"
                      onClick={() => drawAndNotify(round)}
                      className="btn-ghost is-accent"
                    >
                      추첨 후 발송
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRound(round)}
                      className="btn-ghost is-danger"
                      aria-label={`${round.name} 회차 삭제`}
                    >
                      삭제
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Applicants */}
        {selectedId && (
          <section className="mt-12">
            <div className="flex items-baseline justify-between gap-3">
              <p className="label text-accent">신청자</p>
              <span className="text-sm text-muted">
                {selectedRound ? selectedRound.name + ' · ' : ''}
                {apps.length}명
              </span>
            </div>

            {apps.length === 0 ? (
              <p className="glass mt-4 p-6 text-sm text-faint">
                아직 신청자가 없습니다.
              </p>
            ) : (
              <div className="glass mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line">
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
                      <tr
                        key={a.id}
                        className="border-b border-line align-top last:border-0"
                      >
                        <Td>
                          <span className="font-semibold text-fg">
                            {a.nickname}
                          </span>
                        </Td>
                        <Td>
                          <span className="text-muted">{a.email}</span>
                        </Td>
                        <Td>{a.job || <Dash />}</Td>
                        <Td>{a.food_restriction || <Dash />}</Td>
                        <Td>
                          <span className="block max-w-xs leading-relaxed text-muted">
                            {a.reason}
                          </span>
                        </Td>
                        <Td>
                          <span
                            className={
                              'inline-block rounded-md px-2.5 py-1 text-xs font-bold ' +
                              STATUS_CLASS[a.status]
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
      </main>

      <footer className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8 sm:px-10">
        <span className="text-sm font-bold text-fg">Upusium</span>
        <span className="text-sm text-faint">운영실</span>
      </footer>
    </div>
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
      <span className="mb-2 flex items-baseline justify-between gap-3">
        <span className="label">
          {label}
          {required && <span className="text-accent"> *</span>}
        </span>
        {hint && <span className="text-xs text-faint">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="label px-4 py-3 text-[0.62rem] first:pl-5">{children}</th>
  )
}

function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-4 py-4 first:pl-5">{children}</td>
}

function Dash() {
  return <span className="text-faint">—</span>
}
