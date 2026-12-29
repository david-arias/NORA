import Image from 'next/image'
import Link from 'next/link'
import { Bento } from '@/components/site/bento'
import { toCard } from '@/components/site/cover'
import { Hero } from '@/components/site/hero'
import { ProjectRail } from '@/components/site/project-rail'
import { Statement } from '@/components/site/statement'
import { FIGURE_COUNT, StatementFigure } from '@/components/site/statement-figures'
import { WaveBand } from '@/components/site/wave-band'
import { quietButton, sectionTitle, wrap } from '@/components/site/ui'
import { getContent } from '@/lib/content'
import { hasAbout, hasContact, STATEMENT_SLOTS } from '@/lib/site'
import { splitBeats } from '@/lib/statement'

const section = 'py-[clamp(72px,10vw,150px)]'

export default async function HomePage() {
  const { projects, site, imageUrl } = await getContent()
  const featured = projects.filter((project) => project.is_featured)
  const shown = (featured.length > 0 ? featured : projects.slice(0, 6)).map((project) => ({
    ...toCard(project, imageUrl),
    label: site.disciplines.find(({ id }) => id === project.discipline)?.title ?? null,
  }))
  const contact = hasContact(site)
  const photo = site.images.about
  const uploaded = STATEMENT_SLOTS.flatMap((slot) => site.images[slot] ?? [])
  const icons = uploaded.length > 0
    ? uploaded.map(({ path }) => (
        <Image key={path} src={imageUrl(path)} alt="" fill sizes="190px" loading="eager" draggable={false} className="object-contain" />
      ))
    : Array.from({ length: FIGURE_COUNT }, (_, index) => <StatementFigure key={index} index={index} />)

  return (
    <>
      <Hero site={site} contact={contact} imageUrl={imageUrl} />

      {site.wavePhrases.length > 0 && <WaveBand phrases={site.wavePhrases} />}

      {site.statement && <Statement text={site.statement} beats={splitBeats(site.statement, site.statementAccents)} icons={icons} />}

      {hasAbout(site) && (
        <section id="sobre-mi" className={`${wrap} ${section} grid scroll-mt-10 items-center gap-[clamp(28px,6vw,100px)] ${photo ? 'md:grid-cols-[1fr_1.5fr]' : ''}`}>
          {photo && (
            <Image
              src={imageUrl(photo.path)}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 768px) 260px, 520px"
              className="reveal aspect-[.85] w-full rounded-r-full bg-surface object-cover max-md:max-w-[260px]"
            />
          )}
          <div className="reveal">
            <h2 className={sectionTitle}>{site.aboutTitle || site.menuAbout}</h2>
            {site.aboutText.split(/\n\s*\n/).filter(Boolean).map((paragraph, index) => (
              <p key={index} className="mt-6 max-w-[58ch] text-[clamp(1.125rem,1.7vw,1.4375rem)] whitespace-pre-line">{paragraph}</p>
            ))}
          </div>
        </section>
      )}

      {site.disciplines.length > 0 && (
        <section className={`${wrap} ${section} grid gap-12`} aria-label={site.disciplinesTitle || 'Disciplinas'}>
          {site.disciplinesTitle && <h2 className={`${sectionTitle} reveal`}>{site.disciplinesTitle}</h2>}
          <Bento items={site.disciplines} label={site.disciplinesTitle || 'Disciplinas'} />
        </section>
      )}

      {shown.length > 0 && (
        <section className="pb-[clamp(72px,10vw,150px)]" aria-labelledby="proyectos">
          <ProjectRail title={site.projectsTitle} projects={shown} />
          {projects.length > shown.length && (
            <div className={wrap}><Link href="/proyectos" className={quietButton}>Ver los {projects.length}</Link></div>
          )}
        </section>
      )}

      {contact && (
        <section className="bg-action">
          <div className={`${wrap} ${section} flex flex-wrap items-center justify-between gap-8`}>
            {site.contactTitle && <h2 className={sectionTitle}>{site.contactTitle}</h2>}
            <Link href="/contacto" className="inline-flex min-h-16 items-center rounded-full bg-ground px-8 text-xl font-medium text-ink no-underline transition duration-300 hover:bg-action-hover hover:text-ink active:scale-[.97]">
              {site.contactLabel}
            </Link>
          </div>
        </section>
      )}
    </>
  )
}
