import Image from 'next/image'
import { itemSlot, type Site } from '@/lib/site'
import { teamLogo } from '@/lib/team-logos'
import { TeamLogo } from './brand-logo'
import { CountUp } from './count-up'
import { Crosses } from './crosses'
import { RichText } from './rich-text'
import { StatementFigure } from './statement-figures'
import { SwapTitle } from './swap-title'
import { TeamRelay } from './team-relay'
import { bigText, bigTitle, wrap } from './ui'

type Props = { site: Site; imageUrl: (path: string) => string }

/** Título, historia con formas intercaladas y foto opcional. */
export function Story({ site, imageUrl }: Props) {
  const photo = site.images.about
  const paragraphs = site.storyText.split(/\n\s*\n/).filter((paragraph) => paragraph.trim())
  return (
    <section
      id="sobre-mi"
      aria-label={site.storyTitle ? undefined : site.menuAbout}
      aria-labelledby={site.storyTitle ? 'historia' : undefined}
      className={`${wrap} scroll-mt-10 pt-[clamp(72px,10vw,150px)] pb-[clamp(56px,7vw,104px)]`}
    >
      {site.storyTitle && <SwapTitle id="historia" text={site.storyTitle} />}
      {(photo || paragraphs.length > 0) && (
        <div className="mt-[clamp(36px,5vw,72px)] grid items-start gap-[clamp(28px,5vw,80px)] md:grid-cols-[1fr_2.6fr]">
          {photo && (
            <Image
              src={imageUrl(photo.path)}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 768px) 260px, 360px"
              className="reveal aspect-[.85] w-full rounded-r-full bg-surface object-cover max-md:max-w-[260px]"
            />
          )}
          <div className="grid gap-[1.1em] md:col-start-2">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className={`${bigText} reveal max-w-none whitespace-pre-line`}><RichText text={paragraph.trim()} /></p>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

/** Titular de cifras, objeto flotante y texto. */
export function Numbers({ site, imageUrl }: Props) {
  const object = site.images['numbers-object']
  return (
    <section
      aria-label={site.numbersLines.length > 0 ? undefined : 'En cifras'}
      aria-labelledby={site.numbersLines.length > 0 ? 'cifras' : undefined}
      className={`${wrap} relative pt-[clamp(40px,5vw,72px)] pb-[clamp(72px,9vw,130px)]`}
    >
      {/* Reserva el alto del objeto flotante aunque el titular tenga una sola línea. */}
      <div className="lg:min-h-[clamp(200px,21vw,300px)]">
        {site.numbersLines.length > 0 && (
          <h2 id="cifras" className={bigTitle}>
            {site.numbersLines.map((line, index) => (
              <span key={index} className="reveal block">
                {line.split(/(\d+)/).map((part, position) =>
                  position % 2 ? <CountUp key={position} value={part} /> : (
                    <RichText key={position} text={part} size="mx-[.16em] size-[.68em] align-[.02em]" />
                  ),
                )}{' '}
              </span>
            ))}
          </h2>
        )}
      </div>
      <div className="absolute top-0 right-(--gutter) size-[clamp(76px,19vw,270px)] max-lg:-top-6 lg:top-[clamp(40px,6vw,96px)] lg:right-[7%]">
        <div className="size-full animate-sway">
          <div className="relative size-full drop-shadow-[0_24px_30px_rgb(0_0_0/.45)] transition-transform duration-500 ease-[cubic-bezier(.3,1.6,.5,1)] hover:scale-112 hover:rotate-6">
            {object
              ? <Image src={imageUrl(object.path)} alt={object.alt} fill sizes="270px" draggable={false} className="object-contain" />
              : <StatementFigure index={4} />}
          </div>
        </div>
      </div>
      {site.numbersText && (
        <p className={`${bigText} reveal mt-[clamp(32px,4.5vw,64px)] ml-auto max-w-[27em]`}><RichText text={site.numbersText} /></p>
      )}
    </section>
  )
}

export function Teams({ site, imageUrl }: Props) {
  return (
    <section aria-label={site.teamsTitle ? undefined : 'Equipos'} aria-labelledby={site.teamsTitle ? 'equipos' : undefined} className="relative border-y border-iron-grey-300 py-[clamp(48px,6.5vw,96px)]">
      <Crosses />
      <div className={`${wrap} grid gap-[clamp(28px,4vw,52px)]`}>
        {(site.teamsTitle || site.teamsNote) && (
          <div className="reveal grid justify-items-center gap-3.5 text-center">
            {site.teamsTitle && <h2 id="equipos" className="text-[clamp(1.125rem,1.5vw,1.375rem)] font-normal text-muted">{site.teamsTitle}</h2>}
            {site.teamsNote && (
              <p className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-1.5 text-[.9375rem]">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />{site.teamsNote}
              </p>
            )}
          </div>
        )}
        <TeamRelay
          names={site.teams.map(({ name }) => name)}
          marks={site.teams.map((item) => {
            const logo = site.images[itemSlot('team', item.id)]
            const mark = logo ? { ...logo, url: imageUrl(logo.path) } : teamLogo(item.name)
            return mark && <TeamLogo key={item.id} logo={mark} color={item.color} />
          })}
          labelledBy={site.teamsTitle ? 'equipos' : undefined}
        />
      </div>
    </section>
  )
}
