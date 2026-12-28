import type { Metadata } from 'next'
import { toCard } from '@/components/site/cover'
import { ProjectList } from '@/components/site/project-list'
import { pageTitle, wrap } from '@/components/site/ui'
import { getContent } from '@/lib/content'

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent()
  return { title: site.projectsTitle, alternates: { canonical: '/proyectos' } }
}

export default async function ProjectsPage() {
  const { projects, site, imageUrl } = await getContent()
  return (
    <section className={`${wrap} min-h-svh pt-[clamp(120px,14vw,170px)] pb-28`}>
      <h1 className={pageTitle}>{site.projectsTitle}</h1>
      <ProjectList projects={projects.map((project) => toCard(project, imageUrl))} disciplines={site.disciplines} />
    </section>
  )
}
