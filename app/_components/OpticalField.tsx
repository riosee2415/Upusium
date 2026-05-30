'use client'
import { useEffect, useRef } from 'react'

// 화면 전체에 깔리는 광학 파티클 네트워크 — 마우스(렌즈)·스크롤(패럴랙스)에 반응.
// "이미지만 광학"이 아니라 화면 전체가 광학 격자라는 컨셉의 베이스 레이어.
type Node = { x: number; y: number; vx: number; vy: number; _y: number }

export default function OpticalField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    const COUNT = 92
    const D = 148 // link distance
    const nodes: Node[] = []
    const rand = (a: number, b: number) => a + Math.random() * (b - a)

    function resize() {
      if (!canvas || !ctx) return
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    function init() {
      nodes.length = 0
      for (let i = 0; i < COUNT; i++) {
        nodes.push({
          x: rand(0, w),
          y: rand(0, h),
          vx: rand(-0.13, 0.13),
          vy: rand(-0.13, 0.13),
          _y: 0,
        })
      }
    }

    let mx = -9999
    let my = -9999
    let sy = 0
    let targetSy = 0
    const onMove = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
    }
    const onLeave = () => {
      mx = -9999
      my = -9999
    }
    const onScroll = () => {
      targetSy = window.scrollY * 0.08
    }
    const mod = (n: number, m: number) => ((n % m) + m) % m

    let raf = 0
    function frame() {
      if (!ctx) return
      sy += (targetSy - sy) * 0.08
      ctx.clearRect(0, 0, w, h)

      for (const n of nodes) {
        n.x += n.vx
        n.y += n.vy
        if (n.x < 0 || n.x > w) n.vx *= -1
        if (n.y < 0 || n.y > h) n.vy *= -1
        n._y = mod(n.y - sy, h)
      }

      // links
      ctx.lineWidth = 1
      for (let i = 0; i < COUNT; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < COUNT; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a._y - b._y
          const dist = Math.hypot(dx, dy)
          if (dist < D) {
            const al = (1 - dist / D) * 0.16
            ctx.strokeStyle = `rgba(118,162,255,${al})`
            ctx.beginPath()
            ctx.moveTo(a.x, a._y)
            ctx.lineTo(b.x, b._y)
            ctx.stroke()
          }
        }
      }

      // mouse lens + nodes
      for (const n of nodes) {
        const dxm = n.x - mx
        const dym = n._y - my
        const dm = Math.hypot(dxm, dym)
        let r = 1.25
        let col = 'rgba(140,178,255,0.45)'
        if (dm < 178) {
          const al = 1 - dm / 178
          ctx.strokeStyle = `rgba(150,228,255,${al * 0.5})`
          ctx.beginPath()
          ctx.moveTo(n.x, n._y)
          ctx.lineTo(mx, my)
          ctx.stroke()
          r = 1.25 + al * 2.4
          col = `rgba(175,236,255,${0.45 + al * 0.55})`
        }
        ctx.fillStyle = col
        ctx.beginPath()
        ctx.arc(n.x, n._y, r, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(frame)
    }

    resize()
    init()

    if (reduce) {
      frame()
      cancelAnimationFrame(raf)
      return
    }

    const onResize = () => {
      resize()
      init()
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    const onVis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) raf = requestAnimationFrame(frame)
    }
    document.addEventListener('visibilitychange', onVis)
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas ref={ref} className="optical-field" aria-hidden="true" />
}
