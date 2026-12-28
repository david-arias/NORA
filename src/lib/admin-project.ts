import 'server-only'
import { notFound } from 'next/navigation'
import { requireAdmin } from './auth'
import { isUuid } from './images/rules'
import type { AdminProject } from './types'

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
