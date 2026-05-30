'use client'
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

// 풀스크린 광학 포털 인트로 — 빛 관통 → 파티클 링 → UPUSIUM 발광 → 로더 → 줌아웃 디졸브.
// 화면을 넓게 사용. canvas로 그려 "고난도 기술" 느낌.
const RUN = 3400 // 본 애니메이션 길이(ms)
const EXIT = 820 // 디졸브 길이(ms)

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)

export default function Intro() {
  const pathname = usePathname()
  const skip = pathname?.startsWith('/vote') ?? false
  const [gone, setGone] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const pctRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (skip) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setGone(true)
      return
    }
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    function resize() {
      if (!canvas || !ctx) return
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    // 링 파티클
    const N = 150
    const parts = Array.from({ length: N }, (_, i) => ({
      a: (i / N) * Math.PI * 2,
      scatter: (Math.random() - 0.5) * 0.22,
      sz: 0.6 + Math.random() * 1.8,
      sp: 0.6 + Math.random() * 0.9,
    }))
    // 외곽으로 튀는 스파크
    const sparks = Array.from({ length: 26 }, () => ({
      a: Math.random() * Math.PI * 2,
      r: Math.random(),
      v: 0.0016 + Math.random() * 0.0042,
      sz: 0.5 + Math.random() * 1.4,
    }))

    const col = (mix: number, alpha: number) => {
      // cyan -> blue -> violet 스펙트럼 (블랙 지배, 빛만 스펙트럼)
      let r: number
      let g: number
      let b: number
      if (mix < 0.5) {
        const t = mix / 0.5
        r = 130 + (95 - 130) * t
        g = 220 + (135 - 220) * t
        b = 255 + (255 - 255) * t
      } else {
        const t = (mix - 0.5) / 0.5
        r = 95 + (150 - 95) * t
        g = 135 + (110 - 135) * t
        b = 255 + (255 - 255) * t
      }
      return `rgba(${r | 0},${g | 0},${b | 0},${alpha})`
    }

    const start = performance.now()
    let raf = 0
    let exiting = false

    function draw(now: number) {
      if (!ctx) return
      const p = clamp01((now - start) / RUN)
      const cx = w / 2
      const cy = h * 0.46
      const grow = easeOutCubic(clamp01(p / 0.62))
      const R = Math.min(w, h) * 0.34 * grow
      const tilt = 0.46
      const rot = (now - start) * 0.00026

      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      // 중심 블룸
      const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5 + 1)
      const bAlpha = 0.5 * grow
      bloom.addColorStop(0, `rgba(120,200,255,${bAlpha})`)
      bloom.addColorStop(0.4, `rgba(90,130,255,${bAlpha * 0.4})`)
      bloom.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = bloom
      ctx.fillRect(0, 0, w, h)

      // 빛 관통 빔 (초반)
      const beamP = clamp01(p / 0.34)
      const beamFade = 1 - clamp01((p - 0.3) / 0.25)
      if (beamFade > 0) {
        const half = (w * 0.62) * easeOutCubic(beamP)
        const grad = ctx.createLinearGradient(cx - half, cy, cx + half, cy)
        grad.addColorStop(0, 'rgba(120,210,255,0)')
        grad.addColorStop(0.5, `rgba(190,235,255,${0.85 * beamFade})`)
        grad.addColorStop(1, 'rgba(120,210,255,0)')
        ctx.fillStyle = grad
        const bh = 2 + 10 * beamFade
        ctx.fillRect(cx - half, cy - bh / 2, half * 2, bh)
      }

      // 회전 스포크 (반대 방향)
      const spokes = 7
      for (let s = 0; s < spokes; s++) {
        const a = (s / spokes) * Math.PI * 2 - rot * 1.4
        const x2 = cx + Math.cos(a) * R * 1.7
        const y2 = cy + Math.sin(a) * R * tilt * 1.7
        const g = ctx.createLinearGradient(cx, cy, x2, y2)
        g.addColorStop(0, `rgba(120,180,255,${0.12 * grow})`)
        g.addColorStop(1, 'rgba(120,180,255,0)')
        ctx.strokeStyle = g
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }

      // 링 파티클 + 네트워크 라인
      const pts: { x: number; y: number; d: number }[] = []
      for (const pt of parts) {
        const a = pt.a + rot * pt.sp
        const rr = R * (1 + pt.scatter)
        const x = cx + Math.cos(a) * rr
        const y = cy + Math.sin(a) * rr * tilt
        const d = (Math.sin(a) + 1) / 2 // 0(뒤)~1(앞)
        pts.push({ x, y, d })
      }
      // 인접 링 연결
      ctx.lineWidth = 1
      for (let i = 0; i < N; i++) {
        const a = pts[i]
        const b = pts[(i + 1) % N]
        const al = (0.06 + a.d * 0.14) * grow
        ctx.strokeStyle = col(i / N, al)
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
      // 입자
      for (let i = 0; i < N; i++) {
        const pt = pts[i]
        const r = parts[i].sz * (0.5 + pt.d) * (0.6 + grow * 0.7)
        ctx.fillStyle = col(i / N, (0.35 + pt.d * 0.6) * grow)
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2)
        ctx.fill()
      }

      // 외곽 스파크
      for (const sp of sparks) {
        sp.r += sp.v
        if (sp.r > 1) {
          sp.r = 0
          sp.a = Math.random() * Math.PI * 2
        }
        const rr = R * (1 + sp.r * 1.4)
        const x = cx + Math.cos(sp.a) * rr
        const y = cy + Math.sin(sp.a) * rr * tilt
        const al = (1 - sp.r) * 0.7 * grow
        ctx.fillStyle = `rgba(160,225,255,${al})`
        ctx.beginPath()
        ctx.arc(x, y, sp.sz, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalCompositeOperation = 'source-over'

      // 로더 갱신 (DOM 직접, 리렌더 없음)
      const pct = Math.round(p * 100)
      if (barRef.current) barRef.current.style.width = `${pct}%`
      if (pctRef.current) pctRef.current.textContent = `${String(pct).padStart(3, '0')} / 100`

      if (p >= 1 && !exiting) {
        exiting = true
        wrap?.classList.add('is-exit')
        window.setTimeout(() => setGone(true), EXIT)
      }
      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [skip])

  if (gone || skip) return null

  return (
    <div ref={wrapRef} className="intro2" aria-hidden="true">
      <canvas ref={canvasRef} className="intro2-canvas" />
      <div className="intro2-center">
        <span className="intro2-word">UPUSIUM</span>
        <div className="intro2-loader">
          <span className="intro2-bar-track">
            <span ref={barRef} className="intro2-bar" />
          </span>
          <span ref={pctRef} className="intro2-pct">
            000 / 100
          </span>
        </div>
      </div>
    </div>
  )
}
