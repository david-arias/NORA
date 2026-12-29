'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { ProjectSummary } from '@/lib/admin-project'
import { count } from '@/lib/format'
import type { ProjectStatus } from '@/lib/types'
import { Icon } from './icons'
import { StatusPill } from './ui'

const FILTERS: { id: ProjectStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'published', label: 'Publicados' },
  { id: 'draft', label: 'Borradores' },
  { id: 'archived', label: 'Archivados' },
]

export function ProjectBoard({ projects }: { projects: ProjectSummary[] }) {
  const [filter, setFilter] = useState<ProjectStatus | 'all'>('all')
  const total = (id: ProjectStatus | 'all') =>
    id === 'all' ? projects.length : projects.filter((project) => project.status === id).length
  const visible = projects.filter((project) => filter === 'all' || project.status === filter)

  if (projects.length === 0) {
    return (
      <div className="pane grid justify-items-start gap-4 p-6 sm:p-8">
        <h2>Aún no hay proyectos</h2>
        <p className="text-muted">Crea el primero. Se guarda como borrador y nadie lo ve hasta que lo publiques.</p>
        <Link className="button" href="/admin/proyectos/nuevo"><Icon name="plus" />Nuevo proyecto</Link>
      </div>
    )
  }
  return (
    <>
      <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        {FILTERS.filter(({ id }) => id === 'all' || total(id) > 0).map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={`min-h-11 rounded-full border px-4 transition-colors ${
              filter === id ? 'border-accent bg-ocean-blue-400/40' : 'border-white/15 bg-white/5 hover:bg-white/10'
            }`}
          >
            {label} <span className="text-iron-grey-900 tabular-nums">{total(id)}</span>
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-5">
        {visible.map((project) => (
          <li key={project.id} className="pane group relative grid grid-rows-[auto_1fr] overflow-hidden transition-colors hover:border-white/30">
            <div className="relative aspect-[16/10] bg-black/30">
              {project.cover ? (
                // eslint-disable-next-line @next/next/no-img-element -- miniatura del panel: no gasta transformaciones
                <img src={project.cover} alt="" loading="lazy" className="size-full object-cover" />
              ) : (
                <span className="grid size-full place-content-center justify-items-center gap-2 text-muted">
                  <Icon name="image" className="size-8" />Sin imágenes
                </span>
              )}
              <span className="absolute top-3 left-3"><StatusPill status={project.status} /></span>
            </div>
            <div className="grid content-start gap-2 p-5">
              <h2 className="flex items-start gap-2 text-xl">
                <Link
                  href={`/admin/proyectos/${project.id}`}
                  className="flex-1 no-underline after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-accent"
                >
                  {project.title}
                </Link>
                {project.featured && <span title="Destacado en la portada"><Icon name="star" className="size-5 text-accent" /><span className="sr-only">Destacado en la portada</span></span>}
              </h2>
              <p className="text-[.9375rem] text-muted">
                {count(project.imageCount, 'imagen', 'imágenes')}, editado {project.updated}
              </p>
              {project.status === 'draft' && (
                <p className="text-[.9375rem]">
                  {project.missing.length === 0
                    ? 'Listo para publicar'
                    : `Para publicar: ${count(project.missing.length, 'punto pendiente', 'puntos pendientes')}`}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
