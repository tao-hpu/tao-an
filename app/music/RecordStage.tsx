'use client'

import { useEffect, useRef, type ReactNode } from 'react'

type Props = { className: string; id?: string; children: ReactNode }

// Measure the stationary frame so the tilt never changes its own hit area.
export default function RecordStage({ className, id, children }: Props) {
  const plane = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const surface = plane.current!
    const frame = surface.parentElement!
    const motion = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)')
    let pending = 0
    let x = 0
    let y = 0

    function update() {
      pending = 0
      const bounds = frame.getBoundingClientRect()
      const axis = (n: number) => Math.max(-1, Math.min(1, n * 2 - 1)).toFixed(3)
      surface.style.setProperty('--tilt-x', axis((x - bounds.left) / bounds.width))
      surface.style.setProperty('--tilt-y', axis((y - bounds.top) / bounds.height))
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !motion.matches) return
      x = event.clientX
      y = event.clientY
      if (!pending) pending = requestAnimationFrame(update)
    }
    function reset() {
      cancelAnimationFrame(pending)
      pending = 0
      surface.style.removeProperty('--tilt-x')
      surface.style.removeProperty('--tilt-y')
    }

    frame.addEventListener('pointermove', move)
    frame.addEventListener('pointerleave', reset)
    frame.addEventListener('pointercancel', reset)
    motion.addEventListener('change', reset)
    window.addEventListener('blur', reset)
    return () => {
      reset()
      frame.removeEventListener('pointermove', move)
      frame.removeEventListener('pointerleave', reset)
      frame.removeEventListener('pointercancel', reset)
      motion.removeEventListener('change', reset)
      window.removeEventListener('blur', reset)
    }
  }, [])

  return (
    <figure id={id} className={className}>
      <div ref={plane} className="record-plane">{children}</div>
    </figure>
  )
}
