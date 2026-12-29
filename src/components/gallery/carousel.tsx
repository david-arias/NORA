'use client'

import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from '@/components/site/ui'
import type { Shot } from '@/lib/shots'
import { ShotImage } from './shot-image'
import { OpenShot } from './viewer'

const arrow = 'grid h-12 w-16 place-items-center rounded-full border border-control text-xl transition duration-300 hover:border-action hover:bg-action'

/**
 * Todas con la misma altura y su proporción real: conviven pantallas apaisadas, móviles y carteles.
 * Con tres o más no tiene principio ni fin: hay una copia a cada lado y al parar vuelve a la del medio.
 */
export function Carousel({ shots, label }: { shots: Shot[]; label: string }) {
  const rail = useRef<HTMLUListElement>(null)
  const count = shots.length
  const endless = count > 2
  const base = endless ? count : 0
  const at = useRef(base)
  const [active, setActive] = useState(0)
  const slides = endless ? [...shots, ...shots, ...shots] : shots

  useEffect(() => {
    const area = rail.current!
    const items = Array.from(area.children) as HTMLElement[]
    const center = (item: HTMLElement) => item.offsetLeft + item.offsetWidth / 2 - area.clientWidth / 2
    const jump = (index: number) => {
      at.current = index
      area.scrollTo({ left: center(items[index]), behavior: 'instant' })
    }
    let frame = 0
    let idle: ReturnType<typeof setTimeout>
    const read = () => {
      const gaps = items.map((item) => Math.abs(center(item) - area.scrollLeft))
      at.current = gaps.indexOf(Math.min(...gaps))
      setActive(at.current % count)
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(read)
      clearTimeout(idle)
      if (endless) idle = setTimeout(() => {
        read()
        if (at.current < count || at.current >= count * 2) jump(count + (at.current % count))
      }, 160)
    }
    // Al cambiar el ancho cambian las medidas: se conserva la imagen que estaba en el centro.
    const resize = new ResizeObserver(() => jump(at.current))
    resize.observe(area)
    area.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(idle)
      resize.disconnect()
      area.removeEventListener('scroll', onScroll)
    }
  }, [count, endless])

  const go = (offset: number) => {
    const area = rail.current!
    const next = endless ? at.current + offset : (at.current + offset + count) % count
    const item = area.children[Math.max(0, Math.min(slides.length - 1, next))] as HTMLElement
    area.scrollTo({ left: item.offsetLeft + item.offsetWidth / 2 - area.clientWidth / 2, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <div>
      <ul
        ref={rail}
        aria-label={label}
        className={`relative flex snap-x snap-mandatory items-center gap-[clamp(12px,1.6vw,24px)] overflow-x-auto py-4 [scrollbar-width:none] ${endless ? '' : 'px-[45vw]'}`}
      >
        {slides.map((shot, index) => {
          const ratio = shot.width / shot.height
          const copy = endless && (index < count || index >= count * 2)
          return (
            <li
              key={index}
              aria-hidden={copy || undefined}
              className={`flex-none snap-center transition duration-700 ease-expo ${index % count === active ? '' : 'scale-[.94] opacity-45'}`}
            >
              <OpenShot
                shot={shot}
                position={(index % count) + 1}
                hidden={copy}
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
        <p aria-live="polite" className="min-w-16 text-center text-muted tabular-nums"><span className="text-ink">{active + 1}</span> de {count}</p>
        <button type="button" aria-label="Imagen siguiente" className={arrow} onClick={() => go(1)}>→</button>
        {shots.some((shot) => shot.caption) && <p className="min-h-[1.55em] w-full text-center text-muted">{shots[active].caption}</p>}
      </div>
    </div>
  )
}
