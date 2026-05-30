'use client'
import { useEffect, useRef } from 'react'

// 연속 3D 패럴랙스 — 요소의 뷰포트 위치를 매 스크롤마다 측정해
// --t(부호: 화면 중앙 기준 위 -1 / 아래 +1)와 --at(절댓값)을 갱신한다.
// 위로/아래로 스크롤 모두에 연속 반응. CSS .scene 이 변환을 담당.
//   sy: translateY 배수 · srx: rotateX 배수 · sz: translateZ(깊이) 배수
//   sf: opacity 페이드 배수(0=페이드 없음) · sb: blur 배수
export default function Parallax({
  children,
  speed = 1,
  rot = 1,
  depth = 1,
  fade = 1,
  blur = 1,
  className = '',
}: {
  children: React.ReactNode
  speed?: number
  rot?: number
  depth?: number
  fade?: number
  blur?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const update = () => {
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      let t = (r.top + r.height / 2 - vh / 2) / (vh / 2)
      if (t < -1.5) t = -1.5
      if (t > 1.5) t = 1.5
      el.style.setProperty('--t', t.toFixed(4))
      el.style.setProperty('--at', Math.min(Math.abs(t), 1).toFixed(4))
      raf = 0
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      ref={ref}
      className={`scene ${className}`}
      style={
        {
          '--sy': speed,
          '--srx': rot,
          '--sz': depth,
          '--sf': fade,
          '--sb': blur,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  )
}
