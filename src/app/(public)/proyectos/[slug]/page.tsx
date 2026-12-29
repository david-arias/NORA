import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProjectView } from '@/components/site/project-view'
import { getContent } from '@/lib/content'
import { coverOf } from '@/lib/images/layout'


type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const { projects } = await getContent()
  return projects.map(({ slug }) => ({ slug }))
}

async function findProject({ params }: Props) {
  const { slug } = await params
  const { projects, site, imageUrl } = await getContent()
  const project = projects.find((item) => item.slug === slug)
  if (!project) notFound()
  return { project, projects, site, imageUrl }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { project, imageUrl } = await findProject(props)
  const cover = coverOf(project.images)
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/proyectos/${project.slug}` },
    // Un ejemplo no es trabajo real: no debe aparecer en buscadores.
    robots: project.is_sample ? { index: false } : undefined,
    openGraph: cover && {
      images: [{ url: imageUrl(cover.storage_path), width: cover.width, height: cover.height, alt: cover.alt_text ?? '' }],
    },
  }
}

export default async function ProjectPage(props: Props) {
  const { project, projects, site, imageUrl } = await findProject(props)
  return <ProjectView project={project} siblings={projects} site={site} imageUrl={imageUrl} />
}
