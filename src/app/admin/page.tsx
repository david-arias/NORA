import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import type { ProjectStatus } from '@/lib/types'

const STATUS: Record<ProjectStatus, string> = {
  published: 'Publicado',
  draft: 'Borrador',
  archived: 'Archivado',
}

export default async function AdminPage() {
  const supabase = await requireAdmin()
  const { data, error } = await supabase
    .from('projects')
    .select('id, title, slug, status, sort_order, images:project_images (count)')
    .order('sort_order')
    .order('created_at', { ascending: false })
  if (error) throw new Error('No se pudieron cargar los proyectos', { cause: error })

  const projects = data as unknown as {
    id: string
    title: string
    slug: string
    status: ProjectStatus
    images: { count: number }[]
  }[]

  return (
    <>
      <div className="title-row">
        <h1>Proyectos</h1>
        <Link className="button" href="/admin/proyectos/nuevo">Nuevo proyecto</Link>
      </div>
      {projects.length === 0 ? (
        <p className="empty">Aún no hay proyectos. Crea el primero: se guarda como borrador y nadie lo ve hasta que lo publiques.</p>
      ) : (
        <ul className="project-rows">
          {projects.map((project) => {
            const count = project.images[0]?.count ?? 0
            return (
              <li key={project.id}>
                <Link href={`/admin/proyectos/${project.id}`}>{project.title}</Link>
                <span>{count === 1 ? '1 imagen' : `${count} imágenes`}</span>
                <span className={`status status-${project.status}`}>{STATUS[project.status]}</span>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
