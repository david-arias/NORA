import type { SupabaseClient } from '@supabase/supabase-js'
import type { Project } from '../types.ts'

// Columnas concretas: el visitante no tiene permiso sobre permission_confirmed.
export const PROJECT_COLUMNS = `id, slug, title, summary, problem, role, solution, outcome,
  technologies, started_on, ended_on, is_featured, sort_order, published_at, updated_at,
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
