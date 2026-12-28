import Image from 'next/image'
import Link from 'next/link'
import { coverOf } from '@/lib/images/layout'
import type { Project } from '@/lib/types'

export function ProjectGrid({
  projects,
  imageUrl,
}: {
  projects: Project[]
  imageUrl: (path: string) => string
}) {
  if (projects.length === 0) return <p className="empty">Los primeros proyectos se publicarán pronto.</p>
  return (
    <ul className="project-grid">
      {projects.map((project, index) => {
        const cover = coverOf(project.images)
        return (
          <li key={project.id}>
            <Link href={`/proyectos/${project.slug}`}>
              <div className="cover">
                {cover ? (
                  <Image
                    src={imageUrl(cover.storage_path)}
                    alt=""
                    fill
                    sizes="(max-width: 700px) 100vw, 50vw"
                    preload={index === 0}
                  />
                ) : (
                  <span aria-hidden="true">{project.title}</span>
                )}
              </div>
              <h3>{project.title}</h3>
            </Link>
            {project.summary && <p>{project.summary}</p>}
          </li>
        )
      })}
    </ul>
  )
}
