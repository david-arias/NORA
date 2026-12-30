'use client'

import { useEffect, useRef, useState } from 'react'
import { Glyph } from './glyphs'
import { reducedMotion } from './ui'

const SPEED = 62 // píxeles por segundo en reposo

/**
 * Cinta continua. Al bajar o subir la página acelera y cambia de sentido, con el cursor encima
 * va más despacio y se puede arrastrar. Con movimiento reducido se queda quieta y se desplaza a mano.
 */
export function Marquee({ items }: { items: React.ReactNode[] }) {
  const band = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [copies, setCopies] = useState(2)

  // Copias suficientes para cubrir el ancho sin huecos.
  useEffect(() => {
    const group = track.current!.children[0] as HTMLElement
    const observer = new ResizeObserver(() =>
      setCopies(Math.ceil((band.current?.offsetWidth ?? 0) / Math.max(1, group.offsetWidth)) + 1))
    observer.observe(band.current!)
    observer.observe(group)
    return () => observer.disconnect()
  }, [items.length])

  useEffect(() => {
    if (reducedMotion()) return
    const box = band.current!
    const rail = track.current!
    let offset = 0
    let speed = 1
    let direction = 1
    let hovered = false
    let grabbed: number | null = null
    let lastScroll = window.scrollY
    let lastTime = 0
    let frame = 0

    const step = (time: number) => {
      const seconds = Math.min(0.05, (time - lastTime) / 1000)
      lastTime = time
      const scrolled = window.scrollY - lastScroll
      lastScroll = window.scrollY
      if (scrolled) direction = Math.sign(scrolled)
      const target = direction * ((hovered ? 0.25 : 1) + Math.min(7, Math.abs(scrolled) / 5))
      speed += (target - speed) * Math.min(1, seconds * 4)
      if (grabbed === null) offset += speed * SPEED * seconds
      const loop = Math.max(1, (rail.children[0] as HTMLElement).offsetWidth)
      offset = ((offset % loop) + loop) % loop
      rail.style.transform = `translate3d(${-offset}px,0,0)`
      frame = requestAnimationFrame(step)
    }

    // Solo se anima mientras está a la vista.
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (!entry.isIntersecting) return
      lastTime = performance.now()
      lastScroll = window.scrollY
      frame = requestAnimationFrame(step)
    })
    view.observe(box)

    const listeners = new AbortController()
    const { signal } = listeners
    const release = () => { grabbed = null }
    box.addEventListener('pointerenter', (event) => { hovered = event.pointerType === 'mouse' }, { signal })
    box.addEventListener('pointerleave', () => { hovered = false }, { signal })
    box.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      grabbed = event.clientX
      box.setPointerCapture(event.pointerId)
    }, { signal })
    box.addEventListener('pointermove', (event) => {
      if (grabbed === null) return
      const moved = grabbed - event.clientX
      grabbed = event.clientX
      offset += moved
      if (moved) {
        direction = Math.sign(moved)
        speed = Math.max(-8, Math.min(8, moved / 2))
      }
    }, { signal })
    box.addEventListener('pointerup', release, { signal })
    box.addEventListener('pointercancel', release, { signal })
    return () => {
      cancelAnimationFrame(frame)
      view.disconnect()
      listeners.abort()
    }
  }, [])

  return (
    <div
      ref={band}
      aria-hidden="true"
      className="cursor-grab touch-pan-y overflow-hidden bg-action py-[.85em] text-[clamp(1.5rem,2.9vw,2.75rem)] leading-none font-bold tracking-[-.035em] text-white select-none active:cursor-grabbing motion-reduce:cursor-auto motion-reduce:touch-auto motion-reduce:overflow-x-auto"
    >
      <div ref={track} className="flex w-max">
        {Array.from({ length: copies }, (_, copy) => (
          <div key={copy} className={`flex flex-none items-center ${copy > 0 ? 'motion-reduce:hidden' : ''}`}>
            {items.map((item, index) => (
              <div key={index} className="flex items-center whitespace-nowrap">
                <div className="transition-transform duration-500 ease-[cubic-bezier(.3,1.9,.5,1)] hover:-translate-y-1 hover:scale-106 hover:-rotate-2">{item}</div>
                <Glyph name="estrella" className="mx-[1.3em] size-[.42em] text-ocean-blue-900" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
