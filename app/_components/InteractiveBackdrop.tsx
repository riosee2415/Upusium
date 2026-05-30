'use client'
import { useEffect, useRef } from 'react'

// 고정 위치 — SSR/CSR 마크업 일치(하이드레이션 안전)
const ORBS = [
  { x: 14, y: 18, s: 220, depth: 34, dur: 15, c: 'rgba(91,134,255,0.55)' },
  { x: 78, y: 12, s: 280, depth: 22, dur: 19, c: 'rgba(58,91,219,0.5)' },
  { x: 64, y: 64, s: 200, depth: 40, dur: 17, c: 'rgba(37,71,200,0.5)' },
  { x: 24, y: 72, s: 240, depth: 28, dur: 21, c: 'rgba(120,160,255,0.42)' },
  { x: 46, y: 38, s: 150, depth: 48, dur: 13, c: 'rgba(91,134,255,0.4)' },
  { x: 88, y: 80, s: 170, depth: 36, dur: 23, c: 'rgba(30,58,138,0.5)' },
  { x: 6, y: 48, s: 160, depth: 44, dur: 18, c: 'rgba(120,160,255,0.36)' },
]

export default function InteractiveBackdrop() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0,
      raf = 0

    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    const onScroll = () => {
      el.style.setProperty('--sy', `${window.scrollY * -0.045}px`)
    }
    const loop = () => {
      cx += (tx - cx) * 0.06
      cy += (ty - cy) * 0.06
      el.style.setProperty('--px', cx.toFixed(3))
      el.style.setProperty('--py', cy.toFixed(3))
      raf = requestAnimationFrame(loop)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div ref={ref} className="backdrop-3d" aria-hidden="true">
      <div className="backdrop-gradient" />
      <div className="backdrop-orbs">
        {ORBS.map((o, i) => (
          <span
            key={i}
            className="orb"
            style={{
              left: `${o.x}%`,
              top: `${o.y}%`,
              width: o.s,
              height: o.s,
              marginLeft: -o.s / 2,
              marginTop: -o.s / 2,
              background: `radial-gradient(circle, ${o.c}, transparent 70%)`,
              ['--depth' as string]: o.depth,
              ['--dur' as string]: `${o.dur}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
}
