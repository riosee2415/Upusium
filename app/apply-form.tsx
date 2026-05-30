'use client'
import { useState } from 'react'

export default function ApplyForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>(
    'idle'
  )
  const [errorMsg, setErrorMsg] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus('sending')
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    const payload = { ...data, consent: data.consent === 'on' }

    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (res.ok && json.ok) {
        setStatus('done')
      } else {
        setStatus('error')
        setErrorMsg(
          json.error === 'duplicate'
            ? '이미 이 회차에 신청하셨습니다.'
            : json.error === 'closed'
              ? '신청이 마감되었습니다.'
              : '신청 처리 중 문제가 발생했습니다.'
        )
      }
    } catch {
      setStatus('error')
      setErrorMsg('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
    }
  }

  if (status === 'done') {
    return (
      <div className="rise flex flex-col items-start gap-3 py-4">
        <span className="label text-accent">접수 완료</span>
        <p className="text-2xl font-extrabold leading-snug text-fg">
          신청이 완료되었습니다.
        </p>
        <p className="text-base leading-relaxed text-muted">
          결과는 이메일로 안내드립니다. 마감 이후 추첨이 진행됩니다.
        </p>
      </div>
    )
  }

  const sending = status === 'sending'

  return (
    <form onSubmit={onSubmit} className="space-y-7">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="이메일" hint="결과 안내 발송" required>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="name@example.com"
            className="field"
          />
        </Field>

        <Field label="닉네임" hint="자리에서 불릴 이름" required>
          <input
            type="text"
            name="nickname"
            required
            placeholder="예) 목요일의 미식가"
            className="field"
          />
        </Field>

        <Field label="직군" hint="선택">
          <input
            type="text"
            name="job"
            placeholder="하는 일 (비워둬도 됩니다)"
            className="field"
          />
        </Field>

        <Field label="못 먹는 음식" hint="선택">
          <input
            type="text"
            name="food_restriction"
            placeholder="알레르기·기피 음식"
            className="field"
          />
        </Field>
      </div>

      <Field label="참여 이유" required>
        <textarea
          name="reason"
          required
          rows={4}
          placeholder="어떤 저녁을 기대하시나요?"
          className="field resize-none leading-relaxed"
        />
      </Field>

      {/* Honeypot — 사람에게는 보이지 않음 */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '-9999px',
          width: '1px',
          height: '1px',
          opacity: 0,
        }}
      />

      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]"
        />
        <span className="text-sm leading-relaxed text-muted">
          신청·추첨·결과 안내를 위해 입력한 개인정보(이메일 등)의 수집과
          이용에 동의합니다.
          <span className="font-semibold text-accent"> (필수)</span>
        </span>
      </label>

      {status === 'error' && (
        <p
          role="alert"
          className="rounded-md border border-accent/50 bg-accent/10 px-4 py-3 text-sm font-medium text-accent"
        >
          {errorMsg}
        </p>
      )}

      <button type="submit" disabled={sending} className="btn w-full sm:w-auto">
        {sending ? '보내는 중…' : '신청서 보내기'}
        {!sending && <span aria-hidden="true">→</span>}
      </button>
    </form>
  )
}

function Field({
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
