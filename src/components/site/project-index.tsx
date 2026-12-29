'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { ProjectCard } from '@/lib/project-card'
import type { Discipline } from '@/lib/site'
import { Cover } from './cover'
import { DisciplineChips, useDisciplineFilter } from './discipline-chips'
import { Arrow } from './project-tile'
import { Scramble } from './scramble'
import { reducedMotion } from './ui'

/** Índice de proyectos. Con ratón, la portada del proyecto señalado sigue al cursor. */
export function ProjectIndex({ projects, disciplines }: { projects: ProjectCard[]; disciplines: Pick<Discipline, 'id' | 'title'>[] }) {
  const { filter, setFilter, shown } = useDisciplineFilter(projects)
  const list = useRef<HTMLUListElement>(null)
  const peek = useRef<HTMLDivElement>(null)
  const [armed, setArmed] = useState(false)
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const area = list.current
    if (!area || !window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) return
    const still = reducedMotion()
    let target = { x: 0, y: 0 }
    let now = { x: 0, y: 0 }
    let frame = 0
    let hidden = true
    const place = () => {
      const tilt = still ? 0 : Math.max(-9, Math.min(9, (target.x - now.x) * 0.06))
      if (peek.current) peek.current.style.transform = `translate3d(${now.x}px,${now.y}px,0) rotate(${tilt}deg)`
    }
    // Se detiene al llegar: sin el cursor en movimiento no gasta nada.
    const tick = () => {
      now = { x: now.x + (target.x - now.x) * 0.16, y: now.y + (target.y - now.y) * 0.16 }
      place()
      const far = Math.hypot(target.x - now.x, target.y - now.y) > 0.3
      frame = far || !peek.current ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (still) {
        now = target
        place()
      } else if (!frame) frame = requestAnimationFrame(tick)
    }
    const sleep = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const aim = (event: PointerEvent) => {
      target = { x: Math.min(event.clientX + 28, innerWidth - 340), y: Math.max(12, Math.min(event.clientY - 110, innerHeight - 250)) }
      // Tras ocultarse, reaparece junto al cursor en vez de cruzar la pantalla.
      if (hidden) now = target
      hidden = false
      wake()
    }
    const onEnter = (event: PointerEvent) => {
      setArmed(true)
      aim(event)
    }
    const onMove = (event: PointerEvent) => {
      aim(event)
      setActive((event.target as Element).closest<HTMLElement>('[data-id]')?.dataset.id ?? null)
    }
    const hide = () => {
      setActive(null)
      hidden = true
      sleep()
    }
    area.addEventListener('pointerenter', onEnter)
    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerleave', hide)
    window.addEventListener('scroll', hide, { passive: true })
    return () => {
      hide()
      area.removeEventListener('pointerenter', onEnter)
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerleave', hide)
      window.removeEventListener('scroll', hide)
    }
  }, [filter])

  return (
    <div>
      <DisciplineChips projects={projects} disciplines={disciplines} filter={filter} onChange={setFilter} />
      <ul key={filter} ref={list} className="mt-6 border-t border-iron-grey-700">
        {shown.map((project) => (
          <li key={project.id} data-id={project.id} className="reveal border-b border-iron-grey-300">
            <Link
              href={`/proyectos/${project.slug}`}
              className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1 py-[clamp(18px,2.1vw,30px)] text-ink no-underline hover:text-ink md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_4.5rem_auto]"
            >
              <span className="text-[clamp(1.625rem,3.7vw,3.375rem)] leading-[1.05] tracking-[-.035em] [overflow-wrap:anywhere] transition-transform duration-500 ease-expo group-hover:translate-x-3 group-focus-visible:translate-x-3">
                {project.title}
                {project.featured && <span aria-hidden="true" className="ml-[.12em] inline-block size-[.2em] rounded-full bg-accent align-[.62em]" />}
              </span>
              <span className="text-[clamp(1rem,1.4vw,1.25rem)] text-muted max-md:col-start-1">
                {project.label}
                {project.sample && <span className="whitespace-nowrap">{project.label && ', '}ejemplo</span>}
              </span>
              <span className="text-xl text-muted max-md:hidden">{project.year && <Scramble text={project.year} />}</span>
              <Arrow className="w-[clamp(28px,2.9vw,42px)] text-accent transition-transform duration-500 ease-expo group-hover:rotate-45 group-focus-visible:rotate-45 max-md:col-start-2 max-md:row-span-2 max-md:row-start-1" />
            </Link>
          </li>
        ))}
      </ul>
      {armed && (
        <div ref={peek} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-20 w-[300px]">
          <div className={`relative aspect-4/3 overflow-hidden rounded-[18px] bg-surface shadow-[0_24px_50px_-12px_#000] transition duration-400 ease-expo ${active ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}>
            {projects.map((project) => (
              <div key={project.id} className={`absolute inset-0 transition duration-450 ease-expo ${project.id === active ? 'opacity-100' : 'scale-110 opacity-0'}`}>
                <Cover project={project} sizes="300px" />
                {project.label && <span className="absolute bottom-3 left-3 rounded-full bg-action px-3 py-1 text-[.9375rem]">{project.label}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
