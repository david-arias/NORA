import Image from 'next/image'
import Link from 'next/link'
import { Bento } from '@/components/site/bento'
import { toCard } from '@/components/site/cover'
import { HeroMosaic } from '@/components/site/hero-mosaic'
import { ProjectRail } from '@/components/site/project-rail'
import { Statement } from '@/components/site/statement'
import { button, quietButton, sectionTitle, wrap } from '@/components/site/ui'
import { getContent } from '@/lib/content'
import { hasAbout, hasContact } from '@/lib/site'

const section = 'py-[clamp(72px,10vw,150px)]'

export default async function HomePage() {
  const { projects, site, imageUrl } = await getContent()
  const featured = projects.filter((project) => project.is_featured)
  const shown = (featured.length > 0 ? featured : projects.slice(0, 6)).map((project) => ({
    ...toCard(project, imageUrl),
    label: site.disciplines.find(({ id }) => id === project.discipline)?.title ?? null,
  }))
  const contact = hasContact(site)

  return (
    <>
      <section className={`${wrap} grid min-h-svh items-center gap-[clamp(24px,5vw,80px)] pt-28 pb-14 max-lg:content-center lg:grid-cols-[1.25fr_1fr]`}>
        <div>
          <h1 className="text-[clamp(2.625rem,5.5vw,5.75rem)] leading-none tracking-[-.03em]">
            {site.headline.split(/\s+/).map((word, index) => (
              <span key={index}>
                <span className="-mb-[.16em] inline-block overflow-hidden pb-[.16em] align-top">
                  <span className="inline-block animate-lift" style={{ animationDelay: `${100 + index * 70}ms` }}>{word}</span>
                </span>{' '}
              </span>
            ))}
          </h1>
          {site.intro && <p className="mt-7 max-w-[34ch] text-[clamp(1.125rem,1.6vw,1.375rem)] text-muted">{site.intro}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/proyectos" className={button}>Ver proyectos</Link>
            {contact && <Link href="/contacto" className={quietButton}>{site.contactLabel}</Link>}
          </div>
        </div>
        <HeroMosaic />
      </section>

      {site.statement && <Statement text={site.statement} />}

      {hasAbout(site) && (
        <section id="sobre-mi" className={`${wrap} ${section} grid scroll-mt-10 items-center gap-[clamp(28px,6vw,100px)] ${site.photo ? 'md:grid-cols-[1fr_1.5fr]' : ''}`}>
          {site.photo && (
            <Image
              src={imageUrl(site.photo.path)}
              alt={site.photo.alt}
              width={site.photo.width}
              height={site.photo.height}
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
