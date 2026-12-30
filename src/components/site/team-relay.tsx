'use client'

import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from './ui'

const PAUSE = 3200
const SLOTS = 5
/** Lo que se ve en cada ancho; debe coincidir con las clases que ocultan huecos. */
const visibleSlots = () => (window.matchMedia('(min-width: 64rem)').matches ? SLOTS : window.matchMedia('(min-width: 40rem)').matches ? 3 : 2)

/** Equipos que se relevan por tandas, uno detrás de otro: su logo o, si no tiene, su nombre. */
export function TeamRelay({ names, marks, labelledBy }: { names: string[]; marks: React.ReactNode[]; labelledBy?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [{ now, before }, setTurn] = useState<{ now: number; before: number | null }>({ now: 0, before: null })

  useEffect(() => {
    if (reducedMotion()) return
    let timer: ReturnType<typeof setInterval> | undefined
    const next = () => {
      const step = visibleSlots()
      if (document.hidden || names.length <= step) return
      setTurn((turn) => ({ now: (turn.now + step) % names.length, before: turn.now }))
    }
    const seen = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry.isIntersecting) timer = setInterval(next, PAUSE)
    })
    seen.observe(box.current!)
    return () => {
      seen.disconnect()
      clearInterval(timer)
    }
  }, [names.length])

  const name = (from: number, slot: number, motion: string) => {
    const index = (from + slot) % names.length
    return (
      <span
        key={`${from}-${motion}`}
        style={{ animationDelay: `${slot * 130 + (motion === 'animate-relay-in' ? 380 : 0)}ms` }}
        className={`col-start-1 row-start-1 grid w-full grid-cols-1 place-items-center ${motion} ${index % 2 ? 'font-normal text-muted' : 'font-bold'}`}
      >
        {marks[index] ?? names[index]}
      </span>
    )
  }

  return (
    <>
      {/* Con movimiento reducido no hay relevo: se muestra la lista entera. */}
      <ul aria-labelledby={labelledBy} className="sr-only motion-reduce:not-sr-only motion-reduce:flex motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-x-10 motion-reduce:gap-y-4 motion-reduce:text-2xl">
        {names.map((item, index) => (
          <li key={index} className="flex items-center">
            <span className={marks[index] ? 'sr-only' : undefined}>{item}</span>
            {marks[index] && <span aria-hidden="true" className="w-40">{marks[index]}</span>}
          </li>
        ))}
      </ul>
      <div ref={box} aria-hidden="true" className="flex items-center justify-around gap-6 motion-reduce:hidden">
        {Array.from({ length: Math.min(SLOTS, names.length) }, (_, slot) => (
          <div
            key={slot}
            className="grid min-h-24 flex-1 grid-cols-1 basis-0 place-items-center overflow-hidden text-center text-[clamp(1.25rem,2vw,1.875rem)] leading-tight tracking-[-.03em] text-balance max-lg:nth-[n+4]:hidden max-sm:nth-[n+3]:hidden"
          >
            {before !== null && name(before, slot, 'animate-relay-out')}
            {name(now, slot, before === null ? '' : 'animate-relay-in')}
          </div>
        ))}
      </div>
    </>
  )
}
