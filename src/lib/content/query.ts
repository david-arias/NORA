import type { SupabaseClient } from '@supabase/supabase-js'
import { readContent, type Site } from '../site.ts'
import type { Project } from '../types.ts'

// Columnas concretas: el visitante no tiene permiso sobre permission_confirmed.
export const PROJECT_COLUMNS = `id, slug, title, summary, problem, role, solution, outcome,
  technologies, discipline, started_on, ended_on, is_featured, sort_order, published_at, updated_at,
  metadata:project_metadata (label, value, kind, sort_order),
  images:project_images (id, storage_path, alt_text, caption, width, height, is_cover, sort_order)`

export async function fetchPublished(client: SupabaseClient): Promise<Project[]> {
  const { data, error } = await client
    .from('projects')
    .select(PROJECT_COLUMNS)
    .eq('status', 'published')
    .order('sort_order')
    .order('published_at', { ascending: false })
    .order('sort_order', { referencedTable: 'project_metadata' })
    .order('sort_order', { referencedTable: 'project_images' })
    .abortSignal(AbortSignal.timeout(10_000))
  if (error) throw new Error(`Supabase no respondió: ${error.message}`)
  return data as unknown as Project[]
}

export type SiteRow = {
  content: unknown
  photo_path: string | null
  photo_alt: string | null
  photo_width: number | null
  photo_height: number | null
}

export const SITE_COLUMNS = 'content, photo_path, photo_alt, photo_width, photo_height'

export function toSite(row: SiteRow): Site {
  const { photo_path: path, photo_alt: alt, photo_width: width, photo_height: height } = row
  return {
    ...readContent(row.content),
    photo: path && width && height ? { path, alt: alt ?? '', width, height } : null,
  }
}

export async function fetchSite(client: SupabaseClient): Promise<Site> {
  const { data, error } = await client
    .from('site_content')
    .select(SITE_COLUMNS)
    .abortSignal(AbortSignal.timeout(10_000))
    .single()
  if (error) throw new Error(`Supabase no respondió: ${error.message}`)
  return toSite(data as SiteRow)
}
