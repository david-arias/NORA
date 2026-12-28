import type { Metadata } from 'next'
import { ProjectGrid } from '@/components/site/project-grid'
import { getContent } from '@/lib/content'

export const metadata: Metadata = { title: 'Proyectos', alternates: { canonical: '/proyectos' } }

export default async function ProjectsPage() {
  const { projects, imageUrl } = await getContent()
  return (
    <section className="band">
      <h1>Proyectos</h1>
      <ProjectGrid projects={projects} imageUrl={imageUrl} />
    </section>
  )
}
