import { Gallery } from '@/components/gallery/gallery'
import type { Project } from '@/lib/types'

const year = (date: string) => date.slice(0, 4)

function period({ started_on, ended_on }: Project): string | null {
  if (!started_on) return ended_on && year(ended_on)
  if (!ended_on) return `Desde ${year(started_on)}`
  return year(started_on) === year(ended_on) ? year(ended_on) : `${year(started_on)} a ${year(ended_on)}`
}

export function ProjectView({
  project,
  imageUrl,
}: {
  project: Project
  imageUrl: (path: string) => string
}) {
  const when = period(project)
  const sections = [
    ['Problema', project.problem],
    ['Solución', project.solution],
    ['Resultado', project.outcome],
  ].filter((section): section is [string, string] => Boolean(section[1]))

  return (
    <article className="mx-auto max-w-[1360px]">
      <header className="project-header pt-[clamp(120px,14vw,170px)]">
        <h1>{project.title}</h1>
        {project.summary && <p className="lead">{project.summary}</p>}
      </header>
      <Gallery
        images={project.images.map((image) => ({
          id: image.id,
          src: imageUrl(image.storage_path),
          alt: image.alt_text ?? '',
          caption: image.caption,
          width: image.width,
          height: image.height,
        }))}
      />
      <div className="band project-body">
        <dl className="facts">
          {project.role && <div><dt>Papel</dt><dd>{project.role}</dd></div>}
          {when && <div><dt>Fecha</dt><dd>{when}</dd></div>}
          {project.technologies.length > 0 && (
            <div><dt>Herramientas</dt><dd>{project.technologies.join(', ')}</dd></div>
          )}
          {project.metadata.map(({ label, value, kind }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {kind === 'link' ? (
                  <a href={value} rel="noopener">{new URL(value).hostname.replace(/^www\./, '')}</a>
                ) : value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="prose">
          {sections.map(([title, text]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </div>
    </article>
  )
}
