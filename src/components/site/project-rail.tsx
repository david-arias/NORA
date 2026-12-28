'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { Cover, type ProjectCard } from './cover'
import { reducedMotion, sectionTitle, wrap } from './ui'

const arrow = 'size-[54px] rounded-full border border-control text-[1.375rem] transition duration-300 hover:bg-action'
const edge = 'max(var(--gutter), calc((100vw - 1360px) / 2 + var(--gutter)))'

export function ProjectRail({ title, projects }: { title: string; projects: (ProjectCard & { label: string | null })[] }) {
  const rail = useRef<HTMLUListElement>(null)
  const slide = (direction: 1 | -1) => {
    const card = rail.current!.firstElementChild as HTMLElement
    rail.current!.scrollBy({ left: direction * (card.offsetWidth + 18), behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <>
      <div className={`${wrap} flex flex-wrap items-end justify-between gap-5`}>
        <h2 id="proyectos" className={sectionTitle}>{title}</h2>
        {projects.length > 1 && (
          <div className="flex gap-3">
            <button type="button" className={arrow} aria-label="Proyecto anterior" onClick={() => slide(-1)}>←</button>
            <button type="button" className={arrow} aria-label="Proyecto siguiente" onClick={() => slide(1)}>→</button>
          </div>
        )}
      </div>
      <ul
        ref={rail}
        style={{ paddingInline: edge, scrollPaddingInline: edge }}
        className="flex snap-x snap-mandatory gap-[18px] overflow-x-auto pt-11 pb-6 [scrollbar-width:none]"
      >
        {projects.map((project) => (
          <li key={project.id} className="w-[min(78vw,620px)] flex-none snap-start">
            <Link href={`/proyectos/${project.slug}`} className="group relative block aspect-4/3 overflow-hidden rounded-[26px] bg-surface text-ink no-underline hover:text-ink">
              <Cover project={project} src={project.cover} sizes="(max-width: 795px) 78vw, 620px" className="transition duration-900 ease-expo group-hover:scale-105" />
              <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-[18px] glass px-5 py-4">
                <span>
                  <span role="heading" aria-level={3} className="block text-[1.375rem] leading-tight font-bold">{project.title}</span>
                  {project.label && <span className="text-iron-grey-900">{project.label}</span>}
                </span>
                <span aria-hidden="true" className="text-2xl text-accent transition duration-400 ease-expo group-hover:rotate-45">↗</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
