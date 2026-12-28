import type { Metadata } from 'next'
import Link from 'next/link'
import { ProjectView } from '@/components/site/project-view'
import { getAdminProject } from '@/lib/admin-project'
import { publicImageUrl } from '@/lib/content'

export const metadata: Metadata = { title: 'Vista previa' }

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { project } = await getAdminProject(id)
  return (
    <div className="site preview">
      <p className="notice">
        Vista previa del último guardado. <Link href={`/admin/proyectos/${id}`}>Volver a editar</Link>
      </p>
      <ProjectView
        project={{ ...project, metadata: project.metadata.filter((item) => item.is_public) }}
        imageUrl={publicImageUrl}
      />
    </div>
  )
}
