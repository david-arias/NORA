import type { Metadata } from 'next'
import Link from 'next/link'
import { Icon } from '@/components/admin/icons'
import { ProjectBoard } from '@/components/admin/project-board'
import { PageTitle } from '@/components/admin/ui'
import { getProjectSummaries } from '@/lib/admin-project'

export const metadata: Metadata = { title: 'Proyectos' }

export default async function ProjectsPage() {
  const projects = await getProjectSummaries()
  return (
    <>
      <PageTitle title="Proyectos" hint="En el mismo orden en que aparecen en el sitio.">
        <Link className="button" href="/admin/proyectos/nuevo"><Icon name="plus" />Nuevo proyecto</Link>
      </PageTitle>
      <ProjectBoard projects={projects} />
    </>
  )
}
