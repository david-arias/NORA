import type { Metadata } from 'next'
import { ProjectGrid } from '@/components/site/project-grid'
import { SwapTitle } from '@/components/site/swap-title'
import { bigText, wrap } from '@/components/site/ui'
import { getContent } from '@/lib/content'
import { toCard } from '@/lib/project-card'

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent()
  return { title: site.projectsTitle, alternates: { canonical: '/proyectos' } }
}

export default async function ProjectsPage() {
  const { projects, site, imageUrl } = await getContent()
  return (
    <section className={`${wrap} min-h-svh pt-[clamp(120px,12vw,170px)] pb-28`}>
      <div className="mb-[clamp(36px,5vw,72px)] flex flex-wrap items-end justify-between gap-x-16 gap-y-8">
        <SwapTitle as="h1" text={site.projectsTitle} fontSize="clamp(2.75rem, 12vw, 10.5rem)" />
        {site.projectsIntro && <p className={`${bigText} max-w-[22em] flex-1 basis-72`}>{site.projectsIntro}</p>}
      </div>
      <ProjectGrid
        projects={projects.map((project) => toCard(project, site.disciplines, imageUrl))}
        disciplines={site.disciplines.map(({ id, title }) => ({ id, title }))}
      />
    </section>
  )
}
