import 'server-only'
import { notFound } from 'next/navigation'
import { requireAdmin } from './auth'
import { publicImageUrl } from './content'
import { timeAgo } from './format'
import { isUuid } from './images/rules'
import { publishChecks } from './publish-check'
import type { AdminProject, ProjectStatus } from './types'

export async function getAdminProject(id: string) {
  const supabase = await requireAdmin()
  if (!isUuid(id)) notFound()
  const { data, error } = await supabase
    .from('projects')
    .select('*, metadata:project_metadata (*), images:project_images (*)')
    .eq('id', id)
    .order('sort_order', { referencedTable: 'project_metadata' })
    .order('sort_order', { referencedTable: 'project_images' })
    .maybeSingle()
  if (error) throw new Error('No se pudo cargar el proyecto', { cause: error })
  if (!data) notFound()
  return { supabase, project: data as unknown as AdminProject }
}

export type ProjectSummary = {
  id: string
  title: string
  slug: string
  status: ProjectStatus
  featured: boolean
  cover: string | null
  imageCount: number
  imageBytes: number
  missing: string[]
  updatedAt: string
  updated: string
}

/** Lo que necesitan los listados del panel, en el orden del sitio. */
export async function getProjectSummaries(): Promise<ProjectSummary[]> {
  const supabase = await requireAdmin()
  const { data, error } = await supabase
    .from('projects')
    .select('*, metadata:project_metadata (*), images:project_images (*)')
    .order('sort_order')
    .order('published_at', { ascending: false })
    .order('sort_order', { referencedTable: 'project_images' })
  if (error) throw new Error('No se pudieron cargar los proyectos', { cause: error })

  const projects = data as unknown as (Omit<AdminProject, 'images'> & {
    images: (AdminProject['images'][number] & { byte_size: number })[]
  })[]
  return projects.map((project) => {
    const cover = project.images.find((image) => image.is_cover) ?? project.images[0]
    return {
      id: project.id,
      title: project.title,
      slug: project.slug,
      status: project.status,
      featured: project.is_featured,
      cover: cover ? publicImageUrl(cover.storage_path) : null,
      imageCount: project.images.length,
      imageBytes: project.images.reduce((total, image) => total + image.byte_size, 0),
      missing: publishChecks(project).filter((check) => !check.done).map((check) => check.label),
      updatedAt: project.updated_at,
      updated: timeAgo(project.updated_at),
    }
  })
}
