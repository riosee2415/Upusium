'use client'
import { useEffect, useState } from 'react'
import type { Round, Application } from '@/lib/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog'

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

// 저장된 UTC ISO → datetime-local 입력값(YYYY-MM-DDTHH:mm).
// 생성 폼이 new Date(input).toISOString()으로 로컬→UTC 변환하므로 프리필도 로컬 getter로 대칭 변환.
function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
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

type Confirm = {
  title: string
  description: string
  confirmLabel: string
  danger?: boolean
  onConfirm: () => void | Promise<void>
}

export default function Dashboard() {
  const [rounds, setRounds] = useState<Round[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [apps, setApps] = useState<Application[]>([])
  const [result, setResult] = useState<string>('')
  const [reasonApp, setReasonApp] = useState<Application | null>(null)
  const [confirm, setConfirm] = useState<Confirm | null>(null)
  const [editRound, setEditRound] = useState<Round | null>(null)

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

  async function updateRound(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editRound) return
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    const r = await fetch('/api/admin/rounds', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editRound.id,
        name: data.name,
        capacity: Number(data.capacity),
        deadline: new Date(data.deadline as string).toISOString(),
        event_date: data.event_date
          ? new Date(data.event_date as string).toISOString()
          : null,
        location: data.location || null,
      }),
    }).then((x) => x.json())
    if (!r.ok) {
      setResult(`수정 실패: ${r.error ?? '알 수 없는 오류'}`)
      return
    }
    setResult(`‘${data.name}’ 회차를 수정했습니다.`)
    setEditRound(null)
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

  // --- 확정형 작업들 (확인 다이얼로그 통과 후 실행) ---
  async function doDelete(round: Round) {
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

  async function doDraw(round: Round) {
    setResult('발송 중…')
    const r = await fetch('/api/admin/draw-and-notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ round_id: round.id }),
    }).then((x) => x.json())
    setResult(
      `총 ${r.total}명 · 성공 ${r.sent} · 실패 ${r.failed?.length ?? 0}`
    )
    if (selectedId === round.id) loadApps(round.id)
  }

  async function doResend(app: Application) {
    setResult(`${app.nickname}님께 재발송 중…`)
    const r = await fetch('/api/admin/resend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ application_id: app.id }),
    }).then((x) => x.json())
    setResult(
      r.ok
        ? `${app.nickname}님께 재발송 완료.`
        : `재발송 실패: ${r.error ?? '알 수 없는 오류'}`
    )
    if (selectedId) loadApps(selectedId)
  }

  // --- 확인 다이얼로그 트리거 ---
  function askDelete(round: Round) {
    setConfirm({
      title: '회차를 삭제할까요?',
      description: `‘${round.name}’ 회차를 삭제합니다. 이 회차의 신청자 데이터도 함께 삭제되며, 되돌릴 수 없습니다.`,
      confirmLabel: '삭제',
      danger: true,
      onConfirm: () => doDelete(round),
    })
  }
  function askDraw(round: Round) {
    setConfirm({
      title: '추첨 후 발송할까요?',
      description: `‘${round.name}’ 정원 ${round.capacity}명을 추첨해 당첨 안내 메일을 발송합니다. 이미 선정된 인원이 있으면 그 대상에게 발송합니다.`,
      confirmLabel: '추첨 후 발송',
      onConfirm: () => doDraw(round),
    })
  }
  function askResend(app: Application) {
    setConfirm({
      title: '안내 메일을 재발송할까요?',
      description: `${app.nickname}(${app.email})님께 당첨 안내 메일을 다시 보냅니다.`,
      confirmLabel: '재발송',
      onConfirm: () => doResend(app),
    })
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
                      onClick={() => askDraw(round)}
                      className="btn-ghost is-accent"
                    >
                      추첨 후 발송
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditRound(round)}
                      className="btn-ghost"
                    >
                      수정
                    </button>
                    <button
                      type="button"
                      onClick={() => askDelete(round)}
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
                      <Th>작업</Th>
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
                          {/* 길이와 무관하게 한 줄 말줄임 → 클릭 시 모달 */}
                          <button
                            type="button"
                            onClick={() => setReasonApp(a)}
                            title="클릭하면 전체 내용을 봅니다"
                            className="block w-full max-w-[12rem] truncate text-left text-muted underline-offset-2 transition-colors hover:text-fg hover:underline sm:max-w-[20rem]"
                          >
                            {a.reason}
                          </button>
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
                        <Td>
                          {a.status === 'pending' ? (
                            <Dash />
                          ) : (
                            <button
                              type="button"
                              onClick={() => askResend(a)}
                              className="btn-ghost is-accent !px-3 !py-1.5 !text-xs"
                            >
                              재발송
                            </button>
                          )}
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

      {/* 이유 전체 보기 모달 */}
      <Dialog
        open={!!reasonApp}
        onOpenChange={(o) => {
          if (!o) setReasonApp(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{reasonApp?.nickname}님의 참여 이유</DialogTitle>
            <DialogDescription>{reasonApp?.email}</DialogDescription>
          </DialogHeader>
          <p className="dialog-body">{reasonApp?.reason}</p>
        </DialogContent>
      </Dialog>

      {/* 회차 수정 모달 */}
      <Dialog
        open={!!editRound}
        onOpenChange={(o) => {
          if (!o) setEditRound(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>회차 수정</DialogTitle>
            <DialogDescription>{editRound?.name}</DialogDescription>
          </DialogHeader>
          {editRound && (
            <form
              key={editRound.id}
              onSubmit={updateRound}
              className="space-y-5"
            >
              <DeskField label="회차 이름" required>
                <input
                  type="text"
                  name="name"
                  required
                  defaultValue={editRound.name}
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
                    defaultValue={editRound.capacity}
                    className="field tabular-nums"
                  />
                </DeskField>
                <DeskField label="장소" hint="선택">
                  <input
                    type="text"
                    name="location"
                    defaultValue={editRound.location ?? ''}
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
                  defaultValue={toLocalInput(editRound.deadline)}
                  className="field tabular-nums"
                />
              </DeskField>

              <DeskField label="모임 일시" hint="선택 · KST">
                <input
                  type="datetime-local"
                  name="event_date"
                  defaultValue={toLocalInput(editRound.event_date)}
                  className="field tabular-nums"
                />
              </DeskField>

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setEditRound(null)}
                  className="btn-ghost"
                >
                  취소
                </button>
                <button type="submit" className="btn">
                  저장
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* 확인 다이얼로그 (삭제 · 발송 · 재발송) */}
      <AlertDialog
        open={!!confirm}
        onOpenChange={(o) => {
          if (!o) setConfirm(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm?.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirm?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              className={confirm?.danger ? 'btn-danger' : 'btn'}
              onClick={() => confirm?.onConfirm()}
            >
              {confirm?.confirmLabel ?? '확인'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
