import type { SupabaseClient } from '@supabase/supabase-js'
import { readContent, type Site, type SiteImages } from '../site.ts'
import type { Project } from '../types.ts'

// Columnas concretas: el visitante no tiene permiso sobre permission_confirmed.
export const PROJECT_COLUMNS = `id, slug, title, summary, problem, role, solution, outcome,
  technologies, discipline, tagline, highlights, gallery_style, is_sample, started_on, ended_on, is_featured, sort_order, published_at, updated_at,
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

/** Contenido general e imágenes del sitio. */
export async function fetchSite(client: SupabaseClient): Promise<Site> {
  const signal = AbortSignal.timeout(10_000)
  const [row, images] = await Promise.all([
    client.from('site_content').select('content').abortSignal(signal).single(),
    client.from('site_images').select('slot, path, alt, width, height').abortSignal(signal),
  ])
  const error = row.error ?? images.error
  if (error) throw new Error(`Supabase no respondió: ${error.message}`)
  const slots = (images.data ?? []).map(({ slot, ...image }) => [slot, image])
  return { ...readContent(row.data?.content), images: Object.fromEntries(slots) as SiteImages }
}
