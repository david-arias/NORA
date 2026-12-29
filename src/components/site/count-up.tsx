'use client'

import { useEffect, useRef } from 'react'
import { reducedMotion } from './ui'

const DURATION = 1400

/** Cifra que cuenta desde cero al entrar en pantalla. Conserva los ceros iniciales. */
export function CountUp({ value }: { value: string }) {
  const node = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const target = Number(value)
    if (!target || reducedMotion()) return
    const element = node.current!
    let frame = 0
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      const start = performance.now()
      const step = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - start) / DURATION))
        element.textContent = String(Math.round(target * (1 - (1 - progress) ** 4))).padStart(value.length, '0')
        if (progress < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    })
    seen.observe(element)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
      element.textContent = value
    }
  }, [value])

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={node} aria-hidden="true" className="tabular-nums">{value}</span>
    </>
  )
}
