'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { ProjectCard } from '@/lib/project-card'
import type { Discipline } from '@/lib/site'
import { ProjectIndex } from './project-index'
import { ProjectMarquee } from './project-marquee'
import { SwapTitle } from './swap-title'
import { pill, quietButton, wrap } from './ui'

const LISTED = 10

/** Proyectos en el inicio: dos filas en movimiento, el índice y el paso a la página completa. */
export function ProjectShowcase({ title, all, projects, disciplines }: {
  title: string
  all: string
  projects: ProjectCard[]
  disciplines: Pick<Discipline, 'id' | 'title'>[]
}) {
  const [paused, setPaused] = useState(false)
  // Los destacados van en grande. Con pocos proyectos, una sola fila con todos.
  const chosen = projects.filter((project) => project.featured)
  const rest = projects.filter((project) => !project.featured)
  const [first, second] = chosen.length > 1 && rest.length > 1 ? [chosen, rest] : [projects, []]

  return (
    <section className="py-[clamp(72px,10vw,150px)]" aria-labelledby="proyectos">
      <div className={`${wrap} flex flex-wrap items-end justify-between gap-6`}>
        <SwapTitle id="proyectos" text={title} />
        <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className={`${pill} min-h-11 text-muted transition-colors hover:border-muted hover:text-ink motion-reduce:hidden`}>
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 fill-current"><path d={paused ? 'M3 1l12 7-12 7z' : 'M2 1h4v14H2zM10 1h4v14h-4z'} /></svg>
          {paused ? 'Reanudar' : 'Pausar'}
        </button>
      </div>
      <div className="mt-[clamp(28px,4vw,60px)] grid gap-[clamp(8px,1vw,14px)]">
        <ProjectMarquee projects={first} label={second.length > 0 ? `${title}: destacados` : title} paused={paused} />
        {second.length > 0 && <ProjectMarquee projects={second} label={`${title}: más`} reverse small paused={paused} />}
      </div>
      <div className={`${wrap} mt-[clamp(32px,4vw,56px)]`}>
        <ProjectIndex projects={projects.slice(0, LISTED)} disciplines={disciplines} />
        <div className="mt-[clamp(32px,4vw,56px)] flex justify-center">
          <Link href="/proyectos" className={quietButton}>{all}</Link>
        </div>
      </div>
    </section>
  )
}
