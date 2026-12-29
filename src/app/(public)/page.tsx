import Image from 'next/image'
import { Numbers, Story, Teams } from '@/components/site/about'
import { Bento } from '@/components/site/bento'
import { DisciplinePanel } from '@/components/site/discipline-panel'
import { Hero } from '@/components/site/hero'
import { ProjectShowcase } from '@/components/site/project-showcase'
import { Statement } from '@/components/site/statement'
import { FIGURE_COUNT, StatementFigure } from '@/components/site/statement-figures'
import { SwapTitle } from '@/components/site/swap-title'
import { TechBand } from '@/components/site/tech-band'
import { WaveBand } from '@/components/site/wave-band'
import { wrap } from '@/components/site/ui'
import { getContent } from '@/lib/content'
import { toCard } from '@/lib/project-card'
import { hasAbout, hasContact, STATEMENT_SLOTS } from '@/lib/site'
import { splitBeats } from '@/lib/statement'

const section = 'py-[clamp(72px,10vw,150px)]'

export default async function HomePage() {
  const { projects, site, imageUrl } = await getContent()
  const contact = hasContact(site)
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

      {hasAbout(site) && <Story site={site} imageUrl={imageUrl} />}

      {(site.numbersLines.length > 0 || site.numbersText) && <Numbers site={site} imageUrl={imageUrl} />}

      {site.teams.length > 0 && <Teams site={site} imageUrl={imageUrl} />}

      {site.disciplines.length > 0 && (
        <section className={`${wrap} ${section} grid gap-[clamp(28px,4vw,56px)]`} aria-label={site.disciplinesTitle || 'Disciplinas'}>
          {site.disciplinesTitle && <SwapTitle text={site.disciplinesTitle} />}
          <Bento
            label={site.disciplinesTitle || 'Disciplinas'}
            items={site.disciplines.map((item, index) => ({
              id: item.id,
              title: item.title,
              glyph: item.glyph,
              panel: <DisciplinePanel site={site} item={item} index={index} imageUrl={imageUrl} />,
            }))}
          />
        </section>
      )}

      <TechBand site={site} imageUrl={imageUrl} />

      {projects.length > 0 && (
        <ProjectShowcase
          title={site.projectsTitle}
          all={site.projectsAll}
          projects={projects.map((project) => toCard(project, site.disciplines, imageUrl))}
          disciplines={site.disciplines.map(({ id, title }) => ({ id, title }))}
        />
      )}
    </>
  )
}
