'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { Discipline } from '@/lib/site'
import { Cover, type ProjectCard } from './cover'

export function ProjectList({ projects, disciplines }: { projects: ProjectCard[]; disciplines: Discipline[] }) {
  const [filter, setFilter] = useState<string | null>(null)
  if (projects.length === 0) return <p className="empty">Los primeros proyectos se publicarán pronto.</p>

  const used = disciplines
    .map(({ id, title }) => ({ id, title, count: projects.filter((project) => project.discipline === id).length }))
    .filter(({ count }) => count > 0)
  const chips = [{ id: null, title: 'Todos', count: projects.length }, ...used]
  const shown = projects.filter((project) => !filter || project.discipline === filter)

  return (
    <>
      {used.length > 1 && (
        <div role="group" aria-label="Filtrar por disciplina" className="mt-10 flex flex-wrap gap-2.5">
          {chips.map(({ id, title, count }) => {
            const active = filter === id
            return (
              <button
                key={title}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(id)}
                className={`min-h-[46px] rounded-full border px-4.5 transition duration-300 ${active ? 'border-white bg-white text-ground' : 'border-line hover:border-muted'}`}
              >
                {title} <span className={`ml-1 font-medium ${active ? 'text-yale-blue-500' : 'text-accent'}`}>{count}</span>
              </button>
            )
          })}
        </div>
      )}
      <ul key={filter} className="mt-9 border-b border-line">
        {shown.map((project, index) => (
          <li key={project.id} className="animate-rise" style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}>
            <Link
              href={`/proyectos/${project.slug}`}
              className="group grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t border-line py-4.5 text-ink no-underline transition-[padding] duration-500 ease-expo hover:pl-4 md:grid-cols-[120px_minmax(0,1.3fr)_minmax(0,1fr)_auto] md:gap-6"
            >
              <span className="relative row-span-2 h-15 overflow-hidden rounded-xl bg-surface md:row-span-1 md:h-21">
                <Cover project={project} src={project.cover} sizes="120px" className="" />
              </span>
              <h2 className="text-[clamp(1.45rem,3vw,2.5rem)] leading-[1.1] font-medium tracking-[-.02em] transition duration-300 group-hover:text-accent">{project.title}</h2>
              <p className="col-start-2 line-clamp-2 text-muted md:col-start-auto">
                {disciplines.find(({ id }) => id === project.discipline)?.title ?? project.summary}
              </p>
              <span aria-hidden="true" className="col-start-3 row-span-2 row-start-1 text-2xl text-accent transition duration-400 ease-expo group-hover:rotate-45 md:col-start-auto md:row-span-1 md:row-start-auto">↗</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
