import { coverOf } from './images/layout'
import type { Discipline } from './site'
import type { Project } from './types'

export const yearOf = (project: Pick<Project, 'started_on' | 'ended_on'>) =>
  (project.ended_on ?? project.started_on)?.slice(0, 4) ?? null

/** Lo que necesitan las tarjetas y los listados. */
export type ProjectCard = Pick<Project, 'id' | 'slug' | 'title' | 'summary' | 'discipline'> & {
  /** Tipo de proyecto; si no se escribió, su disciplina. */
  label: string | null
  year: string | null
  sample: boolean
  featured: boolean
  cover: string | null
}

export function toCard(project: Project, disciplines: Discipline[], imageUrl: (path: string) => string): ProjectCard {
  const { id, slug, title, summary, discipline } = project
  const cover = coverOf(project.images)
  return {
    id, slug, title, summary, discipline,
    label: project.tagline || (disciplines.find((item) => item.id === discipline)?.title ?? null),
    year: yearOf(project),
    sample: project.is_sample,
    featured: project.is_featured,
    cover: cover ? imageUrl(cover.storage_path) : null,
  }
}
