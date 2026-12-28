import Link from 'next/link'
import { ProjectGrid } from '@/components/site/project-grid'
import { getContent } from '@/lib/content'
import { site } from '@/lib/site'


export default async function HomePage() {
  const { projects, imageUrl } = await getContent()
  const featured = projects.filter((project) => project.is_featured)
  const shown = featured.length > 0 ? featured : projects.slice(0, 6)

  return (
    <>
      <section className="hero">
        <h1>{site.headline}</h1>
      </section>
      <section className="band" aria-labelledby="proyectos">
        <div className="title-row">
          <h2 id="proyectos">{featured.length > 0 ? 'Proyectos destacados' : 'Proyectos'}</h2>
          {projects.length > shown.length && <Link href="/proyectos">Ver los {projects.length}</Link>}
        </div>
        <ProjectGrid projects={shown} imageUrl={imageUrl} />
      </section>
    </>
  )
}
