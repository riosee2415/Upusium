'use client'
import { useState } from 'react'
import Dashboard from './dashboard'

export default function VotePage() {
  const [authed, setAuthed] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function login(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (res.ok) {
        setAuthed(true)
        setError('')
      } else {
        setError('비밀번호가 올바르지 않습니다.')
      }
    } catch {
      setError('비밀번호가 올바르지 않습니다.')
    } finally {
      setBusy(false)
    }
  }

  if (authed) return <Dashboard />

  return (
    <main className="relative mx-auto flex w-full max-w-[68rem] flex-1 flex-col px-6 sm:px-10 lg:px-16">
      <header className="rise flex items-center justify-between gap-4 border-b-2 border-double pt-10 pb-4 rule">
        <span className="kicker text-[0.7rem] text-claret">우 푸 지 움</span>
        <span className="kicker text-[0.62rem] text-ink-faint">
          운영실 · 비공개
        </span>
      </header>

      <section className="flex flex-1 items-center justify-center py-20">
        <div className="rise w-full max-w-md">
          <p
            className="kicker text-[0.72rem] text-ink-faint"
            style={{ animationDelay: '0.05s' }}
          >
            The Editor’s Desk
          </p>
          <h1
            className="rise font-display mt-4 text-[clamp(2.6rem,8vw,4rem)] font-light leading-[0.95] tracking-[-0.02em] text-ink"
            style={{ animationDelay: '0.12s' }}
          >
            Upusium <span className="italic text-claret">운영자</span>
          </h1>
          <p
            className="rise mt-5 max-w-sm text-base leading-relaxed text-ink-soft"
            style={{ animationDelay: '0.2s' }}
          >
            회차를 짓고, 신청을 살피고, 자리를 추첨합니다. 입장하려면
            운영자 비밀번호가 필요합니다.
          </p>

          <form
            onSubmit={login}
            className="rise mt-10 border-t-2 border-double pt-8 rule"
            style={{ animationDelay: '0.3s' }}
          >
            <label className="block">
              <span className="mb-3 flex items-baseline justify-between gap-3">
                <span className="kicker text-[0.6rem] text-ink">비밀번호</span>
                <span className="text-xs italic text-ink-faint">
                  운영자 전용
                </span>
              </span>
              <input
                type="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="field-line w-full pb-2 text-lg tracking-widest"
              />
            </label>

            {error && (
              <p
                role="alert"
                className="mt-6 border-l-2 border-claret pl-4 text-sm italic text-claret"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn-press group mt-8 inline-flex items-center gap-3 border border-ink bg-ink px-9 py-4 text-paper disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="kicker text-[0.7rem]">
                {busy ? '확인 중…' : '입장'}
              </span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </button>
          </form>
        </div>
      </section>

      <footer className="mt-auto flex items-center justify-between border-t pb-10 pt-4 rule">
        <span className="kicker text-[0.6rem] text-ink-faint">Upusium</span>
        <span className="text-xs italic text-ink-faint">
          한 회차에 한 번, 진심으로.
        </span>
      </footer>
    </main>
  )
}
