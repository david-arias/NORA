import type { Metadata } from 'next'
import { ProjectEditor } from '@/components/admin/project-editor'
import { getAdminProject } from '@/lib/admin-project'
import { publicImageUrl } from '@/lib/content'
import { fetchSite } from '@/lib/content/query'
import { IMAGE_BUCKET } from '@/lib/env'

export const metadata: Metadata = { title: 'Editar proyecto' }

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { supabase, project } = await getAdminProject(id)
  const { data: files } = await supabase.storage.from(IMAGE_BUCKET).list(id, { limit: 1000 })
  const orphanCount = Math.max(0, (files?.length ?? 0) - project.images.length)
  const imageUrls = Object.fromEntries(
    project.images.map((image) => [image.id, publicImageUrl(image.storage_path)]),
  )
  const { disciplines, tools } = await fetchSite(supabase)
  return (
    <ProjectEditor
      project={project}
      imageUrls={imageUrls}
      orphanCount={orphanCount}
      disciplines={disciplines}
      tools={tools.map(({ name }) => name).filter(Boolean)}
    />
  )
}
