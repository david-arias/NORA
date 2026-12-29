'use client'

import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '@/components/site/ui'
import type { Shot } from '@/lib/shots'
import { ShotImage } from './shot-image'
import { OpenShot } from './viewer'

const arrow = 'grid h-12 w-16 place-items-center rounded-full border border-control text-xl transition duration-300 hover:border-action hover:bg-action'

/** Todas con la misma altura y su proporción real: conviven pantallas apaisadas, móviles y carteles. */
export function Carousel({ shots, label }: { shots: Shot[]; label: string }) {
  const rail = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const area = rail.current!
    let frame = 0
    const read = () => {
      const middle = area.scrollLeft + area.clientWidth / 2
      const gaps = Array.from(area.children, (item) => {
        const { offsetLeft, offsetWidth } = item as HTMLElement
        return Math.abs(offsetLeft + offsetWidth / 2 - middle)
      })
      setActive(gaps.indexOf(Math.min(...gaps)))
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(read)
    }
    area.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      area.removeEventListener('scroll', onScroll)
    }
  }, [])

  const go = (offset: number) => {
    const area = rail.current!
    const item = area.children[(active + offset + shots.length) % shots.length] as HTMLElement
    area.scrollTo({ left: item.offsetLeft + item.offsetWidth / 2 - area.clientWidth / 2, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <div>
      <ul
        ref={rail}
        aria-label={label}
        className="relative flex snap-x snap-mandatory items-center gap-[clamp(12px,1.6vw,24px)] overflow-x-auto py-4 [scrollbar-width:none] before:w-[45vw] before:flex-none after:w-[45vw] after:flex-none"
      >
        {shots.map((shot, index) => {
          const ratio = shot.width / shot.height
          return (
            <li key={shot.id} className={`flex-none snap-center transition duration-700 ease-expo ${index === active ? '' : 'scale-[.94] opacity-45'}`}>
              <OpenShot
                shot={shot}
                position={index + 1}
                style={{ aspectRatio: ratio, height: `min(clamp(300px, 41vw, 640px), 74svh, ${(84 / ratio).toFixed(2)}vw)` }}
                className="block overflow-hidden rounded-[clamp(16px,2vw,26px)] bg-surface"
              >
                <ShotImage shot={shot} alt="" sizes="(max-width: 767px) 84vw, 66vw" className="size-full object-cover" />
              </OpenShot>
            </li>
          )
        })}
      </ul>
      <div className="mx-auto mt-4 flex max-w-[1360px] flex-wrap items-center justify-center gap-x-5 gap-y-3 px-(--gutter)">
        <button type="button" aria-label="Imagen anterior" className={arrow} onClick={() => go(-1)}>←</button>
        <p aria-live="polite" className="min-w-16 text-center text-muted tabular-nums"><span className="text-ink">{active + 1}</span> de {shots.length}</p>
        <button type="button" aria-label="Imagen siguiente" className={arrow} onClick={() => go(1)}>→</button>
        <p className="min-h-[1.55em] w-full text-center text-muted">{shots[active]?.caption}</p>
      </div>
    </div>
  )
}
