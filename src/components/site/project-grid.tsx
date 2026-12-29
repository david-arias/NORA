'use client'

import type { ProjectCard } from '@/lib/project-card'
import type { Discipline } from '@/lib/site'
import { DisciplineChips, useDisciplineFilter } from './discipline-chips'
import { ProjectTile } from './project-tile'

/** Todos los proyectos en dos columnas desfasadas. */
export function ProjectGrid({ projects, disciplines }: { projects: ProjectCard[]; disciplines: Pick<Discipline, 'id' | 'title'>[] }) {
  const { filter, setFilter, shown } = useDisciplineFilter(projects)
  if (projects.length === 0) return <p className="empty">Los primeros proyectos se publicarán pronto.</p>
  return (
    <>
      <DisciplineChips projects={projects} disciplines={disciplines} filter={filter} onChange={setFilter} />
      <ul
        key={filter}
        className={`mt-9 grid gap-x-[clamp(16px,4vw,58px)] gap-y-[clamp(20px,6vw,88px)] md:grid-cols-2 ${shown.length > 1 ? 'md:pb-[clamp(60px,11vw,158px)]' : ''}`}
      >
        {shown.map((project, index) => (
          <li key={project.id} className={index % 2 ? 'md:translate-y-[clamp(60px,11vw,158px)]' : ''}>
            <div className="reveal">
              <ProjectTile project={project} captioned sizes="(max-width: 767px) 92vw, 46vw" className="aspect-16/10" />
              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h2 className="text-[clamp(1.25rem,1.9vw,1.75rem)] tracking-[-.02em]">{project.title}</h2>
                <p className="text-muted">{[project.label, project.year].filter(Boolean).join(', ')}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
