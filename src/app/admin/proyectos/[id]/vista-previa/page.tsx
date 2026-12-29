import type { Metadata } from 'next'
import Link from 'next/link'
import { ProjectView } from '@/components/site/project-view'
import { getAdminProject } from '@/lib/admin-project'
import { getContent, publicImageUrl } from '@/lib/content'

export const metadata: Metadata = { title: 'Vista previa' }

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [{ project }, { site }] = await Promise.all([getAdminProject(id), getContent()])
  return (
    <div className="pb-24">
      <p className="glass fixed inset-x-4 bottom-4 z-30 mx-auto flex w-fit max-w-full flex-wrap items-center gap-x-4 rounded-2xl px-5 py-3">
        Vista previa del último guardado.
        <Link href={`/admin/proyectos/${id}`} className="inline-flex min-h-11 items-center">Volver a editar</Link>
      </p>
      <ProjectView
        project={{ ...project, metadata: project.metadata.filter((item) => item.is_public) }}
        site={site}
        imageUrl={publicImageUrl}
      />
    </div>
  )
}
