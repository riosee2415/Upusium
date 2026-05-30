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
    <div className="flex min-h-full flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 sm:px-10">
        <span className="text-lg font-extrabold tracking-tight text-fg">
          Upusium
        </span>
        <span className="label">운영실 · 비공개</span>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="rise glass-strong w-full max-w-md p-8 sm:p-10">
          <p className="label text-accent">운영자 입장</p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-fg">
            Upusium 운영실
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            회차를 짓고, 신청을 살피고, 자리를 추첨합니다.
          </p>

          <form onSubmit={login} className="mt-8 space-y-5">
            <label className="block">
              <span className="label mb-2 block">운영자 비밀번호</span>
              <input
                type="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="field tracking-widest"
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-md border border-accent/50 bg-accent/10 px-4 py-3 text-sm font-medium text-accent"
              >
                {error}
              </p>
            )}

            <button type="submit" disabled={busy} className="btn w-full">
              {busy ? '확인 중…' : '입장'}
            </button>
          </form>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8 sm:px-10">
        <span className="text-sm font-bold text-fg">Upusium</span>
        <span className="text-sm text-faint">운영실</span>
      </footer>
    </div>
  )
}
