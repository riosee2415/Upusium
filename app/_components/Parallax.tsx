'use client'
import { useEffect, useRef } from 'react'

// 스크롤 위치에 따라 --p (-1..1) CSS 변수를 갱신 → CSS에서 3D 패럴랙스/회전에 사용.
// speed: 이동량 배수, rot: rotateX 배수, depth: translateZ 배수.
export default function Parallax({
  children,
  speed = 1,
  rot = 0,
  depth = 0,
  className = '',
}: {
  children: React.ReactNode
  speed?: number
  rot?: number
  depth?: number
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
      const center = r.top + r.height / 2
      const rel = (center - vh / 2) / vh // 화면 중앙 통과 시 0, 위/아래로 -1..1
      el.style.setProperty('--p', rel.toFixed(4))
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
      className={`parallax ${className}`}
      style={
        {
          '--pspeed': speed,
          '--prot': rot,
          '--pdepth': depth,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  )
}
