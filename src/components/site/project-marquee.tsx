'use client'

import { useEffect, useRef, useState } from 'react'
import type { ProjectCard } from '@/lib/project-card'
import { ProjectTile } from './project-tile'
import { reducedMotion } from './ui'

const SPEED = 48

/**
 * Fila de portadas que avanza sola y sin fin. Se detiene con el cursor, con el foco o en pausa,
 * y se puede arrastrar. Con movimiento reducido es una fila que se desplaza a mano.
 */
export function ProjectMarquee({ projects, label, reverse = false, small = false, paused = false }: {
  projects: ProjectCard[]
  label: string
  reverse?: boolean
  small?: boolean
  paused?: boolean
}) {
  const box = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const stopped = useRef(paused)
  const [copies, setCopies] = useState(2)

  useEffect(() => {
    stopped.current = paused
  }, [paused])

  // Copias suficientes para cubrir el ancho sin huecos.
  useEffect(() => {
    const group = track.current!.children[0] as HTMLElement
    const observer = new ResizeObserver(() =>
      setCopies(Math.ceil((box.current?.offsetWidth ?? 0) / Math.max(1, group.offsetWidth)) + 1))
    observer.observe(box.current!)
    observer.observe(group)
    return () => observer.disconnect()
  }, [projects])

  useEffect(() => {
    if (reducedMotion()) return
    const area = box.current!
    const rail = track.current!
    const group = rail.children[0] as HTMLElement
    const cruise = reverse ? SPEED : -SPEED
    let x = 0
    let speed = cruise
    let hovered = false
    let focused = false
    let drag: { id: number; x: number; time: number; moved: number } | null = null
    let last = 0
    let frame = 0

    const place = () => {
      const loop = group.offsetWidth
      if (loop) x = ((x % loop) - loop) % loop
      rail.style.transform = `translate3d(${x}px,0,0)`
    }
    const tick = (now: number) => {
      const seconds = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!drag) {
        const target = hovered || focused || stopped.current ? 0 : cruise
        speed += (target - speed) * Math.min(1, seconds * 4)
        x += speed * seconds
        place()
      }
      frame = requestAnimationFrame(tick)
    }

    const onEnter = (event: PointerEvent) => { hovered = event.pointerType === 'mouse' }
    const onLeave = () => { hovered = false }
    const onDown = (event: PointerEvent) => {
      if (event.button === 0) drag = { id: event.pointerId, x: event.clientX, time: event.timeStamp, moved: 0 }
    }
    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return
      const step = event.clientX - drag.x
      drag.moved += Math.abs(step)
      // Hasta aquí puede ser un clic: el enlace solo se desactiva al arrastrar de verdad.
      if (drag.moved > 6 && !area.hasPointerCapture(drag.id)) {
        area.setPointerCapture(drag.id)
        rail.style.pointerEvents = 'none'
      }
      x += step
      speed = Math.max(-1800, Math.min(1800, (step / Math.max(1, event.timeStamp - drag.time)) * 1000))
      drag.x = event.clientX
      drag.time = event.timeStamp
      place()
    }
    const onUp = () => {
      drag = null
      setTimeout(() => { rail.style.pointerEvents = '' })
    }
    const onFocus = (event: FocusEvent) => {
      const link = event.target as HTMLElement
      if (!link.matches(':focus-visible')) return
      focused = true
      x = Math.min(0, (area.offsetWidth - link.offsetWidth) / 2 - link.parentElement!.offsetLeft)
      place()
    }
    const onBlur = () => { focused = false }

    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (!entry.isIntersecting) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }, { rootMargin: '100px' })
    seen.observe(area)
    area.addEventListener('pointerenter', onEnter)
    area.addEventListener('pointerleave', onLeave)
    area.addEventListener('pointerdown', onDown)
    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerup', onUp)
    area.addEventListener('pointercancel', onUp)
    area.addEventListener('focusin', onFocus)
    area.addEventListener('focusout', onBlur)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
      area.removeEventListener('pointerenter', onEnter)
      area.removeEventListener('pointerleave', onLeave)
      area.removeEventListener('pointerdown', onDown)
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerup', onUp)
      area.removeEventListener('pointercancel', onUp)
      area.removeEventListener('focusin', onFocus)
      area.removeEventListener('focusout', onBlur)
    }
  }, [projects, reverse])

  const card = small
    ? 'w-[clamp(230px,58vw,444px)] lg:w-[min(44vw,710px)] aspect-4/3'
    : 'w-[min(86vw,800px)] lg:w-[min(80vw,1280px)] aspect-16/10'

  return (
    <div
      ref={box}
      className="cursor-grab touch-pan-y overflow-clip py-1.5 [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)] active:cursor-grabbing motion-reduce:overflow-x-auto"
    >
      <div ref={track} className="flex w-max will-change-transform">
        {Array.from({ length: copies }, (_, copy) => (
          <ul key={copy} aria-label={copy ? undefined : label} aria-hidden={copy > 0 || undefined} className={`relative flex ${copy ? 'motion-reduce:hidden' : ''}`}>
            {projects.map((project) => (
              <li key={project.id} className="mr-[clamp(12px,1.4vw,20px)] flex-none">
                <ProjectTile
                  project={project}
                  small={small}
                  hidden={copy > 0}
                  sizes={small ? '(max-width: 1023px) 58vw, 44vw' : '(max-width: 1023px) 86vw, 80vw'}
                  className={card}
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
