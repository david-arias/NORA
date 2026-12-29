import Link from 'next/link'
import type { CSSProperties } from 'react'
import { characterArt } from '@/lib/character'
import { hasContact, type Site } from '@/lib/site'
import { socialIcon } from '@/lib/social'
import { splitEmail, talkArt } from '@/lib/talk'
import { sampleTalk } from '@/lib/talk-sample'
import { CopyButton } from './copy-button'
import { SwapTitle } from './swap-title'
import { TalkFigure } from './talk-figure'
import { bigText, quietButton, wrap } from './ui'

const pill = 'inline-flex min-h-10 items-center rounded-full border border-control px-4'

/** Más contenido que los demás títulos, para que mande el correo, y sin partir la palabra más larga. */
const titleSize = (title: string) =>
  `min(clamp(2.6rem, 5.6vw, 5.6rem), ${(100 / (Math.max(...title.split(/\s+/).map((word) => word.length)) * 0.8)).toFixed(2)}cqw)`

/** Correo enorme en dos líneas. El tamaño sale de la línea más larga para que nunca se corte. */
function BigEmail({ email }: { email: string }) {
  const { user, domain, ending } = splitEmail(email)
  const longest = Math.max(user.length + 1.6, domain.length + ending.length)
  return (
    <div className="[container-type:inline-size]">
      <a
        href={`mailto:${email}`}
        aria-label={`Escribir a ${email}`}
        style={{ fontSize: `clamp(1.25rem, ${(100 / (longest * 0.6)).toFixed(2)}cqw, 6.8rem)` }}
        className="group reveal inline-block leading-[1.02] font-bold tracking-[-.05em] text-ink no-underline hover:text-ink"
      >
        {user}
        <span className="ml-[.02em] text-transparent transition-colors duration-350 [-webkit-text-stroke:.035em_var(--color-accent)] group-hover:text-accent group-focus-visible:text-accent">@</span>
        <br />
        {domain}<span className="text-accent">{ending}</span>
      </a>
    </div>
  )
}

/** Sección final de cada página: invitación a escribir, redes, pie y el personaje que saluda. */
export function Talk({ site, imageUrl }: { site: Site; imageUrl: (path: string) => string }) {
  const contact = hasContact(site)
  const art = talkArt(site.images, imageUrl)
  const menuArt = characterArt(site.images, imageUrl)
  const ratio = art?.ratio ?? menuArt?.ratio ?? sampleTalk.ratio

  return (
    <footer
      id="hablamos"
      style={{ '--ratio': ratio } as CSSProperties}
      className="relative overflow-clip border-t border-iron-grey-300 [--fig:min(78vw,360px)] md:[--fig:clamp(280px,34vw,520px)]"
    >
      <div className={`${wrap} relative pt-[clamp(72px,10vw,140px)] pb-[calc(var(--fig)/var(--ratio)+64px)] md:pb-7`}>
        <div className="relative z-1 md:max-w-[calc(100%-var(--fig)-8px)]">
          {site.contactTitle && (
            <div className="[container-type:inline-size]">
              <SwapTitle text={site.contactTitle} fontSize={titleSize(site.contactTitle)} />
            </div>
          )}

          <div className="mt-[clamp(28px,4vw,56px)]">
            {contact ? <BigEmail email={site.email} /> : <p className={`${bigText} reveal max-w-[22ch] font-medium`}>{site.headline}</p>}
          </div>

          <div className="mt-[clamp(40px,5vw,72px)] grid gap-7">
            {site.talkOpen.length > 0 && (
              <div className="grid gap-2.5">
                {site.talkOpenTitle && <p className="text-xl">{site.talkOpenTitle}</p>}
                <ul className="flex flex-wrap gap-2">
                  {site.talkOpen.map((item, index) => <li key={index} className={pill}>{item}</li>)}
                </ul>
              </div>
            )}
            {contact && (
              <div className="flex flex-wrap gap-2">
                <CopyButton text={site.email} label={site.talkCopy} />
                <Link href="/contacto" className={`${quietButton} group min-h-14 gap-2 px-7`}>
                  {site.talkDetails}
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </Link>
              </div>
            )}
            {site.links.length > 0 && (
              <ul className="flex flex-wrap gap-3 border-t border-line pt-6">
                {site.links.map(({ label, url }) => {
                  const icon = socialIcon(url)
                  return (
                    <li key={url}>
                      <a
                        href={url}
                        rel="me noopener"
                        aria-label={label}
                        title={label}
                        className="grid size-16 place-items-center rounded-full border border-control font-bold text-ink no-underline transition duration-300 hover:-translate-y-1 hover:border-action hover:bg-action hover:text-ink focus-visible:-translate-y-1 focus-visible:bg-action"
                      >
                        {icon
                          ? <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6.5 fill-current"><path d={icon} /></svg>
                          : <span aria-hidden="true">{[...label].slice(0, 2).join('')}</span>}
                      </a>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div className="mt-[clamp(56px,8vw,110px)] flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-line pt-3 text-muted">
            <p>© {new Date().getFullYear()} {site.name}</p>
            {site.location && <p>{site.location}</p>}
            <a href="#" className="inline-flex min-h-11 items-center no-underline">Volver arriba ↑</a>
          </div>
        </div>

        <div className="absolute bottom-0 left-1/2 w-(--fig) -translate-x-1/2 md:right-(--gutter) md:left-auto md:translate-x-0">
          <TalkFigure name={site.name} greetings={site.talkGreetings} art={art} menuArt={menuArt} optimize />
        </div>
      </div>
    </footer>
  )
}
