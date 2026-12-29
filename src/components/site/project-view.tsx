import Link from 'next/link'
import { Carousel } from '@/components/gallery/carousel'
import { Mosaic } from '@/components/gallery/mosaic'
import { ShotImage } from '@/components/gallery/shot-image'
import { OpenShot, Viewer } from '@/components/gallery/viewer'
import type { GlyphName } from '@/lib/glyphs'
import { toCard, type ProjectCard } from '@/lib/project-card'
import { projectShots } from '@/lib/shots'
import { itemSlot, type Site } from '@/lib/site'
import { plainName } from '@/lib/tools'
import type { Project } from '@/lib/types'
import { ToolLogo } from './brand-logo'
import { Cover } from './cover'
import { Glyph } from './glyphs'
import { Arrow, ProjectTile, SampleBadge } from './project-tile'
import { RingLink } from './ring-link'
import { SwapTitle } from './swap-title'
import { bigTitle, linkPill, pill, wrap } from './ui'

const year = (date: string) => date.slice(0, 4)

function period({ started_on, ended_on }: Project): string | null {
  if (!started_on) return ended_on && year(ended_on)
  if (!ended_on) return `Desde ${year(started_on)}`
  return year(started_on) === year(ended_on) ? year(ended_on) : `${year(started_on)} a ${year(ended_on)}`
}

const GLYPHS: GlyphName[] = ['estallido', 'molino', 'trebol', 'aro', 'flor', 'rayos', 'atomo', 'puntos']
const section = 'py-[clamp(56px,8vw,116px)]'
const label = 'text-[1.0625rem] text-muted'
const statement = 'text-[clamp(1.5rem,3.35vw,3.125rem)] leading-[1.16] tracking-[-.03em] text-pretty max-w-none whitespace-pre-line'

/** Línea divisoria con una forma que gira. */
const Break = ({ glyph }: { glyph: GlyphName }) => (
  <div aria-hidden="true" className={`${wrap} relative`}>
    <div className="h-px bg-iron-grey-300" />
    <span className="absolute top-1/2 left-1/2 grid -translate-1/2 bg-ground px-3 text-accent"><Glyph name={glyph} className="size-[clamp(36px,3.7vw,52px)]" /></span>
  </div>
)

export function ProjectView({ project, site, imageUrl, siblings = [] }: {
  project: Project
  site: Site
  imageUrl: (path: string) => string
  /** Todos los publicados, en el orden del sitio. Sin ellos no hay navegación entre proyectos. */
  siblings?: Project[]
}) {
  const card = toCard(project, site.disciplines, imageUrl)
  const shots = projectShots(project, imageUrl)
  const [cover, ...rest] = shots
  const links = project.metadata.filter(({ kind }) => kind === 'link')
  const facts = [
    { label: 'Papel', value: project.role },
    { label: 'Fecha', value: period(project) },
    ...project.metadata.filter(({ kind }) => kind === 'text'),
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value))
  const discipline = site.disciplines.find(({ id }) => id === project.discipline)?.title
  const tags = [card.year, project.tagline ? discipline : null].filter(Boolean)

  const place = siblings.findIndex(({ id }) => id === project.id)
  const others = place < 0 ? [] : [...siblings.slice(place + 1), ...siblings.slice(0, place)].map((item) => toCard(item, site.disciplines, imageUrl))
  const next = others.at(0)
  const previous = others.length > 1 ? others.at(-1) : undefined
  // Primero los de la misma disciplina; el siguiente ya tiene su propio espacio al final.
  const related = others.slice(1)
    .sort((a, b) => Number(b.discipline === project.discipline) - Number(a.discipline === project.discipline))
    .slice(0, 3)

  // El título llena el ancho según su palabra más larga.
  const longest = Math.max(...project.title.split(/\s+/).map((word) => word.length))

  return (
    <Viewer shots={shots}>
      <article>
        <header className={`${wrap} pt-[clamp(104px,10vw,150px)]`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/proyectos" className={linkPill}><span aria-hidden="true">←</span>{site.projectsTitle}</Link>
            {place >= 0 && siblings.length > 1 && (
              <p className="text-muted tabular-nums max-md:order-last max-md:hidden">Proyecto <span className="text-ink">{place + 1}</span> de {siblings.length}</p>
            )}
            {next && (
              <nav aria-label="Otros proyectos" className="flex gap-2">
                {previous && <Link href={`/proyectos/${previous.slug}`} aria-label={`Anterior: ${previous.title}`} className={linkPill}><span aria-hidden="true">←</span><span className="max-w-[12em] truncate max-md:hidden">{previous.title}</span></Link>}
                <Link href={`/proyectos/${next.slug}`} aria-label={`Siguiente: ${next.title}`} className={linkPill}><span className="max-w-[12em] truncate max-md:hidden">{next.title}</span><span aria-hidden="true">→</span></Link>
              </nav>
            )}
          </div>

          <div className="mt-[clamp(40px,5.5vw,80px)] flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
            <p className="text-[clamp(1.125rem,1.8vw,1.625rem)] tracking-[-.02em]">{card.label}</p>
            <ul className="flex flex-wrap gap-2">
              {project.is_sample && <li><SampleBadge className="min-h-10 border border-iron-grey-400" /></li>}
              {tags.map((tag) => <li key={tag} className={pill}>{tag}</li>)}
            </ul>
          </div>
          <div className="mt-[clamp(14px,1.6vw,24px)]">
            <SwapTitle as="h1" text={project.title} fontSize={`clamp(2.25rem, min(13vw, ${(125 / longest).toFixed(1)}vw), 12rem)`} />
          </div>

          {(project.summary || links.length > 0) && (
            <div className="mt-[clamp(28px,4vw,56px)] flex items-center justify-between gap-10 max-md:flex-col max-md:items-start">
              {project.summary && <p className="max-w-[26em] animate-rise text-[clamp(1.375rem,2.7vw,2.5rem)] leading-[1.18] tracking-[-.025em] text-pretty">{project.summary}</p>}
              {links[0] && <RingLink href={links[0].value} label={links[0].label} />}
            </div>
          )}

          {(facts.length > 0 || links.length > 0) && (
            <dl className="mt-[clamp(36px,5vw,72px)] grid border-y border-iron-grey-300 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
              {facts.map((fact) => (
                <div key={fact.label} className="grid content-start gap-1.5 border-iron-grey-300 py-5 pr-5 max-sm:not-first:border-t lg:not-first:border-l lg:not-first:pl-5">
                  <dt className={label}>{fact.label}</dt>
                  <dd className="text-[1.1875rem] leading-snug [overflow-wrap:anywhere]">{fact.value}</dd>
                </div>
              ))}
              {links.length > 0 && (
                <div className="grid content-start gap-2.5 border-iron-grey-300 py-5 max-sm:not-first:border-t lg:not-first:border-l lg:not-first:pl-5">
                  <dt className={label}>{links.length > 1 ? 'Enlaces' : 'Enlace'}</dt>
                  {links.map((link) => (
                    <dd key={link.label}>
                      <a href={link.value} rel="noopener" className={linkPill}>{link.label}<Arrow className="w-3.5" /></a>
                    </dd>
                  ))}
                </div>
              )}
            </dl>
          )}
        </header>

        {cover && (
          <OpenShot shot={cover} position={1} className="relative mt-[clamp(36px,4.4vw,64px)] block h-[clamp(260px,50vw,780px)] w-full overflow-hidden bg-surface">
            <span className="absolute inset-x-0 -inset-y-[11%] drift">
              <ShotImage shot={cover} alt="" sizes="100vw" preload className="size-full object-cover" />
            </span>
          </OpenShot>
        )}

        {project.problem && (
          <section className={`${wrap} ${section} grid gap-x-10 gap-y-6 md:grid-cols-[1fr_2.9fr]`}>
            <h2 className={`${label} leading-normal font-normal`}>{site.caseProblem}</h2>
            <p className={`${statement} reveal`}>
              <Glyph name="estallido" className="mr-[.32em] inline-block size-[.74em] align-[-.04em] text-accent" />{project.problem}
            </p>
          </section>
        )}

        {project.solution && (
          <>
            <div aria-hidden="true" className={wrap}><div className="h-px bg-iron-grey-300" /></div>
            <section className={`${wrap} ${section} grid items-start gap-x-[clamp(32px,5vw,72px)] gap-y-10 ${project.highlights.length > 0 ? 'lg:grid-cols-[1fr_1.2fr]' : ''}`}>
              <div className={project.highlights.length > 0 ? 'lg:sticky lg:top-28' : 'grid gap-x-10 gap-y-6 lg:grid-cols-2'}>
                <h2 className={`${bigTitle} reveal text-[clamp(2.25rem,5.4vw,5rem)]!`}>{site.caseSolution}</h2>
                <p className={`${project.highlights.length > 0 ? 'mt-[clamp(20px,2.6vw,36px)]' : ''} max-w-[34em] text-[clamp(1.125rem,1.45vw,1.375rem)] leading-normal whitespace-pre-line`}>{project.solution}</p>
              </div>
              {project.highlights.length > 0 && (
                <ol className="grid gap-3 sm:grid-cols-2">
                  {project.highlights.map(({ title, text }, index, list) => {
                    const strong = index % 4 === 0
                    const wide = list.length % 2 === 1 && index === list.length - 1
                    return (
                      <li key={index} className={`reveal ${wide ? 'sm:col-span-2' : ''}`}>
                        <div className={`group flex h-full min-h-[clamp(200px,19vw,272px)] flex-col justify-between gap-8 rounded-[26px] p-[clamp(20px,1.8vw,28px)] transition-transform duration-500 ease-expo hover:-translate-y-1.5 ${strong ? 'bg-action' : 'bg-surface'}`}>
                          <Glyph name={GLYPHS[index % GLYPHS.length]} className={`size-13 self-end ${strong ? 'text-white' : 'text-accent'}`} />
                          <div className="grid gap-3">
                            <h3 className="text-[clamp(1.375rem,1.85vw,1.75rem)] leading-none tracking-[-.03em] uppercase">{title}</h3>
                            {text && <p className={`text-[1.0625rem] leading-snug ${strong ? 'text-white' : 'text-iron-grey-900'}`}>{text}</p>}
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ol>
              )}
            </section>
          </>
        )}

        {project.outcome && (
          <>
            <div aria-hidden="true" className={wrap}><div className="h-px bg-iron-grey-300" /></div>
            <section className={`${wrap} ${section} grid gap-x-10 gap-y-6 md:grid-cols-[1fr_2.9fr]`}>
              <h2 className={`${label} leading-normal font-normal`}>{site.caseOutcome}</h2>
              <p className={`${statement} reveal`}>{project.outcome}</p>
            </section>
          </>
        )}

        {project.technologies.length > 0 && (
          <>
            <Break glyph="molino" />
            <section className={`${wrap} ${section} grid gap-[clamp(24px,3vw,44px)]`}>
              <h2 className={`${bigTitle} reveal`}>{site.caseTools}</h2>
              <ul className="flex flex-wrap gap-3">
                {project.technologies.map((name) => {
                  // Una herramienta de la biblioteca usa el logo que tenga allí.
                  const tool = site.tools.find((item) => plainName(item.name) === plainName(name)) ?? { id: '', name, color: false }
                  const logo = site.images[itemSlot('tool', tool.id)]
                  return (
                    <li key={name} className="inline-flex min-h-14 items-center gap-3 rounded-full border border-iron-grey-400 px-6 text-[clamp(1.0625rem,1.5vw,1.375rem)] transition duration-300 ease-out hover:-translate-y-1 hover:border-action hover:bg-action">
                      <ToolLogo tool={tool} url={logo ? imageUrl(logo.path) : null} className="size-6" />
                      {name}
                    </li>
                  )
                })}
              </ul>
            </section>
          </>
        )}

        {rest.length > 0 && (
          <>
            <Break glyph="flor" />
            <section className={section}>
              <div className={wrap}><SwapTitle text={site.caseGallery} /></div>
              <div className="mt-[clamp(24px,3.4vw,52px)]">
                {project.gallery_style === 'mosaic' || rest.length === 1
                  ? <div className={wrap}><Mosaic shots={rest} label={site.caseGallery} /></div>
                  : <Carousel shots={rest} label={site.caseGallery} />}
              </div>
            </section>
          </>
        )}

        {related.length > 0 && (
          <>
            <Break glyph="trebol" />
            <section className={`${wrap} ${section}`}>
              <h2 className={`${bigTitle} reveal`}>{site.caseRelated}</h2>
              <ul className="mt-[clamp(24px,3.4vw,52px)] grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <li key={item.id} className="reveal">
                    <ProjectTile project={item} small captioned sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 30vw" className="aspect-4/3" />
                    <h3 className="mt-4 text-[1.375rem] tracking-[-.02em]">{item.title}</h3>
                    {item.label && <p className="mt-1 text-muted">{item.label}</p>}
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}

        {next && <NextProject project={next} label={site.caseNext} />}
      </article>
    </Viewer>
  )
}

function NextProject({ project, label }: { project: ProjectCard; label: string }) {
  const words = project.title.split(/\s+/)
  return (
    <Link href={`/proyectos/${project.slug}`} className="group block border-t border-iron-grey-300 text-ink no-underline transition-colors duration-700 ease-expo hover:bg-action hover:text-ink focus-visible:bg-action">
      <span className={`${wrap} grid items-center gap-x-10 gap-y-8 py-[clamp(48px,8vw,116px)] md:grid-cols-[1.9fr_1fr]`}>
        <span className="grid gap-3">
          <span className="text-[1.25rem] text-muted transition-colors duration-500 group-hover:text-ink group-focus-visible:text-ink">{label}</span>
          <span className="text-[clamp(2.25rem,7vw,6.75rem)] leading-[.98] font-bold tracking-[-.045em] [overflow-wrap:anywhere] uppercase">
            {words.slice(0, -1).join(' ')}{' '}
            <span className="inline-block">
              {words.at(-1)}
              <Arrow className="ml-[.24em] inline-block w-[.5em] align-[-.02em] text-accent transition duration-500 ease-expo group-hover:rotate-45 group-hover:text-ink group-focus-visible:rotate-45 group-focus-visible:text-ink" />
            </span>
          </span>
          {project.label && <span className="text-[clamp(1.125rem,1.7vw,1.5rem)] text-muted transition-colors duration-500 group-hover:text-ink group-focus-visible:text-ink">{project.label}</span>}
        </span>
        <span className="relative block aspect-4/3 overflow-hidden rounded-[26px] bg-surface transition-transform duration-700 ease-expo group-hover:-rotate-2 group-hover:scale-[1.03]">
          <Cover project={project} sizes="(max-width: 767px) 92vw, 34vw" />
        </span>
      </span>
    </Link>
  )
}
