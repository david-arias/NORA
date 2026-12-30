import Link from 'next/link'
import type { ProjectCard } from '@/lib/project-card'
import { Cover } from './cover'

export const SampleBadge = ({ className = '' }: { className?: string }) => (
  <span className={`inline-flex items-center gap-2 rounded-full bg-ground/80 px-3.5 py-1.5 text-[.9375rem] leading-tight text-ink ${className}`}>
    <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />Ejemplo
  </span>
)

const rise = 'can-hover:translate-y-4 can-hover:opacity-0 transition duration-500 ease-expo group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100'

/**
 * Portada enlazada. Con el cursor encima se oscurece y el título se compone letra a letra;
 * en pantallas táctiles el título se ve siempre.
 */
export function ProjectTile({ project, sizes, className = '', small = false, captioned = false, hidden = false }: {
  project: ProjectCard
  sizes: string
  className?: string
  small?: boolean
  /** El título ya va debajo: en pantallas táctiles no se repite encima. */
  captioned?: boolean
  /** Copia decorativa de una cinta: no la anuncian los lectores ni recibe el foco. */
  hidden?: boolean
}) {
  const details = [project.label, project.year].filter(Boolean).join(', ')
  return (
    <Link
      href={`/proyectos/${project.slug}`}
      draggable={false}
      tabIndex={hidden ? -1 : undefined}
      aria-label={[project.title, details, project.sample && 'proyecto de ejemplo'].filter(Boolean).join('. ')}
      className={`group relative block overflow-hidden bg-surface text-ink no-underline select-none hover:text-ink ${small ? 'rounded-[18px]' : 'rounded-[26px]'} ${className}`}
    >
      <Cover
        project={project}
        sizes={sizes}
        className="transition duration-700 ease-expo can-hover:group-hover:scale-[1.03] can-hover:group-hover:brightness-[.35] can-hover:group-hover:grayscale can-hover:group-focus-visible:brightness-[.35] can-hover:group-focus-visible:grayscale"
      />
      {project.sample && <SampleBadge className="absolute top-4 left-4" />}
      <span
        aria-hidden="true"
        className={`absolute inset-0 flex flex-col gap-3 p-[clamp(18px,2.4vw,40px)] can-hover:items-center can-hover:justify-center can-hover:text-center no-hover:justify-end no-hover:bg-linear-to-t no-hover:from-carbon-black-100 no-hover:from-15% no-hover:via-carbon-black-100/80 no-hover:via-55% no-hover:to-transparent no-hover:to-90% no-hover:pr-24 ${captioned ? 'no-hover:hidden' : ''}`}
      >
        <span className={`leading-[.95] font-bold tracking-[-.04em] text-balance uppercase ${small ? 'text-[clamp(1.375rem,2.1vw,2.25rem)]' : 'text-[clamp(1.75rem,3.6vw,3.75rem)]'}`}>
          {project.title.split(/\s+/).map((word, index, words) => {
            const before = words.slice(0, index).join('').length
            return (
              <span key={index} className="mr-[.24em] inline-block overflow-hidden pt-[.12em] pb-[.08em] align-top last:mr-0">
                {[...word].map((letter, position) => (
                  <span
                    key={position}
                    style={{ transitionDelay: `${Math.min(before + position, 24) * 22}ms` }}
                    className="inline-block transition-transform duration-550 ease-expo can-hover:translate-y-[125%] group-hover:translate-y-0 group-focus-visible:translate-y-0"
                  >
                    {letter}
                  </span>
                ))}
              </span>
            )
          })}
        </span>
        {project.year && <span className={`text-lg text-iron-grey-900 delay-150 no-hover:hidden ${rise}`}>{project.year}</span>}
        {!small && project.summary && (
          <span className={`line-clamp-3 max-w-[32em] text-[clamp(1rem,1.25vw,1.25rem)] leading-snug delay-200 no-hover:hidden ${rise}`}>{project.summary}</span>
        )}
        {project.label && (
          <span className={`w-fit rounded-full border border-white/40 px-4 py-1.5 text-[.9375rem] leading-tight delay-250 ${rise}`}>{project.label}</span>
        )}
      </span>
      <span
        aria-hidden="true"
        className={`absolute right-4 bottom-4 grid place-items-center rounded-full bg-action transition duration-450 ease-[cubic-bezier(.3,1.5,.5,1)] can-hover:scale-40 can-hover:opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 ${small ? 'size-12' : 'size-[clamp(52px,4.6vw,68px)]'}`}
      >
        <Arrow className="w-[40%]" />
      </span>
    </Link>
  )
}

export const Arrow = ({ className }: { className: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" className={className}><path d="M4 12 12 4M5 4h7v7" /></svg>
)
