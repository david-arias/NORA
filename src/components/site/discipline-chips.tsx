'use client'

import { useState } from 'react'
import type { ProjectCard } from '@/lib/project-card'
import type { Discipline } from '@/lib/site'

/** Filtro por disciplina compartido por el índice del inicio y la página de proyectos. */
export function useDisciplineFilter(projects: ProjectCard[]) {
  const [filter, setFilter] = useState<string | null>(null)
  return { filter, setFilter, shown: projects.filter((project) => !filter || project.discipline === filter) }
}

export function DisciplineChips({ projects, disciplines, filter, onChange }: {
  projects: ProjectCard[]
  disciplines: Pick<Discipline, 'id' | 'title'>[]
  filter: string | null
  onChange: (filter: string | null) => void
}) {
  const used = disciplines
    .map(({ id, title }) => ({ id, title, count: projects.filter((project) => project.discipline === id).length }))
    .filter(({ count }) => count > 0)
  if (used.length < 2) return null
  return (
    <div role="group" aria-label="Filtrar por disciplina" className="flex flex-wrap gap-2">
      {[{ id: null, title: 'Todos', count: projects.length }, ...used].map(({ id, title, count }) => {
        const active = filter === id
        return (
          <button
            key={title}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(id)}
            className={`inline-flex min-h-11 items-center gap-2.5 rounded-full border pr-2.5 pl-4.5 transition duration-300 ${active ? 'border-white bg-white text-ground' : 'border-line hover:border-muted'}`}
          >
            {title}
            <span className={`min-w-7 rounded-full px-2 py-0.5 text-center text-[.9375rem] ${active ? 'bg-action text-white' : 'bg-surface text-muted'}`}>{count}</span>
          </button>
        )
      })}
    </div>
  )
}
