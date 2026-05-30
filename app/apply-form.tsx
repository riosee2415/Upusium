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
      <div className="rise flex flex-col items-start gap-4 border-l-2 border-claret pl-6 py-2">
        <span className="kicker text-[0.62rem] text-claret">접수 완료</span>
        <p className="font-display text-3xl font-light leading-snug text-ink">
          신청이 완료되었습니다.
        </p>
        <p className="text-base leading-relaxed text-ink-soft">
          결과는 이메일로 안내드립니다. 마감 이후 추첨이 진행됩니다.
        </p>
      </div>
    )
  }

  const sending = status === 'sending'

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
        <Field label="이메일" hint="결과 안내가 발송됩니다" required>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="name@example.com"
            className="field-line w-full pb-2 text-lg"
          />
        </Field>

        <Field label="닉네임" hint="자리에서 불릴 이름" required>
          <input
            type="text"
            name="nickname"
            required
            placeholder="예) 목요일의 미식가"
            className="field-line w-full pb-2 text-lg"
          />
        </Field>

        <Field label="직군" hint="선택">
          <input
            type="text"
            name="job"
            placeholder="하는 일, 또는 비워두기"
            className="field-line w-full pb-2 text-lg"
          />
        </Field>

        <Field label="못 먹는 음식" hint="선택">
          <input
            type="text"
            name="food_restriction"
            placeholder="알레르기·기피 음식"
            className="field-line w-full pb-2 text-lg"
          />
        </Field>
      </div>

      <Field label="참여 이유" hint="저녁을 함께 하고 싶은 마음을" required>
        <textarea
          name="reason"
          required
          rows={4}
          placeholder="어떤 저녁을 기대하시나요?"
          className="field-line w-full resize-none pb-2 text-lg leading-relaxed"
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

      <label className="flex cursor-pointer items-start gap-3 pt-2">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-1 h-4 w-4 shrink-0 accent-[var(--claret)]"
        />
        <span className="text-sm leading-relaxed text-ink-soft">
          신청·추첨·결과 안내를 위해 입력한 개인정보(이메일 등)의 수집과
          이용에 동의합니다.
          <span className="text-claret"> (필수)</span>
        </span>
      </label>

      {status === 'error' && (
        <p
          role="alert"
          className="border-l-2 border-claret pl-4 text-sm italic text-claret"
        >
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="btn-press group inline-flex items-center gap-3 border border-ink bg-ink px-9 py-4 text-paper disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="kicker text-[0.7rem]">
          {sending ? '보내는 중…' : '신청서 보내기'}
        </span>
        <span
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:translate-x-1"
        >
          →
        </span>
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
      <span className="mb-3 flex items-baseline justify-between gap-3">
        <span className="kicker text-[0.6rem] text-ink">
          {label}
          {required && <span className="text-claret"> *</span>}
        </span>
        {hint && (
          <span className="text-xs italic text-ink-faint">{hint}</span>
        )}
      </span>
      {children}
    </label>
  )
}
