import Image from 'next/image'
import Link from 'next/link'
import { D_PATH } from '@/lib/shapes'
import type { ImageSlot, Site } from '@/lib/site'
import { CursorFigure, PersonFigure } from './hero-figures'
import { HeroStage } from './hero-stage'
import { RotatingWords } from './rotating-words'
import { button, quietButton, wrap } from './ui'

const GLYPHS = [
  D_PATH,
  'M45 0V100A50 50 0 0 1 45 0ZM55 0A50 50 0 0 1 55 100Z',
  `${D_PATH}M24 24V76H50A26 26 0 0 0 50 24Z`,
]

const Glyph = ({ index }: { index: number }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" className="ml-[.18em] inline-block size-[.68em] animate-[spin_16s_linear_infinite] fill-accent align-[.01em]">
    <path fillRule="evenodd" d={GLYPHS[index]} />
  </svg>
)

export function Hero({ site, contact, imageUrl }: { site: Site; contact: boolean; imageUrl: (path: string) => string }) {
  const picture = (slot: ImageSlot, sizes: string, className: string, fallback: React.ReactNode) => {
    const image = site.images[slot]
    if (!image) return fallback
    return (
      <Image
        src={imageUrl(image.path)}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={slot === 'hero-main'}
        className={`object-contain ${className}`}
      />
    )
  }

  const last = site.heroLine3 || site.heroWords.length > 0
  const longest = Math.max(
    site.heroLine1.length,
    site.heroLine2.length + 2,
    site.heroLine3.length + 1 + Math.max(0, ...site.heroWords.map((word) => word.length)),
  )
  const line = 'block animate-unveil lg:whitespace-nowrap'

  return (
    <HeroStage
      main={picture('hero-main', '(max-width: 1023px) 96vw, 800px', 'object-right-top', <PersonFigure />)}
      second={picture('hero-second', '(max-width: 1023px) 46vw, 25vw', '', <CursorFigure />)}
    >
      <div className={`${wrap} flex flex-1 flex-col justify-between gap-10 pt-32 pb-12 lg:gap-8 lg:pb-16`}>
        <p className="text-[clamp(1.0625rem,1.6vw,1.375rem)] tracking-[-.02em]">
          <b className="mr-3">{site.name}</b><span className="text-muted">{site.headline}</span>
        </p>

        {/* El tamaño depende de la línea más larga, para que cualquier texto quepa en el ancho. */}
        <h1
          style={{ '--chars': longest } as React.CSSProperties}
          className="text-[clamp(1.25rem,calc(134vw/var(--chars)),11vw)] leading-[1.04] font-bold tracking-[-.04em] text-wrap uppercase lg:text-[clamp(2rem,calc(106vw/var(--chars)),min(6.6vw,7.5rem))]"
        >
          <span className={line}>{site.heroLine1}<Glyph index={0} /></span>{' '}
          {site.heroLine2 && (
            <span className={`${line} [animation-delay:70ms] lg:pl-[1.4em]`}>{site.heroLine2}<Glyph index={1} /></span>
          )}{' '}
          {last && (
            <span className={`${line} [animation-delay:140ms]`}>
              {site.heroLine3} {site.heroWords.length > 0 && <RotatingWords words={site.heroWords} />}
              <span className="text-accent">.</span><Glyph index={2} />
            </span>
          )}
        </h1>

        <div className="flex items-end justify-between gap-8 max-md:flex-col max-md:items-start">
          <div>
            {site.intro && <p className="mb-7 max-w-[30em] text-[clamp(1.125rem,1.7vw,1.5rem)] leading-[1.42] tracking-[-.01em]">{site.intro}</p>}
            <div className="flex flex-wrap gap-3">
              <Link href="/proyectos" className={button}>{site.heroButton}</Link>
              {contact && <Link href="/contacto" className={`${quietButton} bg-ground/40 backdrop-blur-sm`}>{site.contactLabel}</Link>}
            </div>
          </div>
          {site.ringText && (
            <Link
              href={contact ? '/contacto' : '/proyectos'}
              aria-label={contact ? site.contactLabel : site.heroButton}
              className="group relative block w-[clamp(120px,11vw,164px)] flex-none rounded-full text-ink hover:text-ink"
            >
              <span aria-hidden="true" className="absolute inset-0 rounded-full bg-ground/75" />
              <svg viewBox="0 0 100 100" aria-hidden="true" className="relative block w-full animate-[spin_24s_linear_infinite] overflow-visible">
                <defs><path id="sello" d="M10 50a40 40 0 1 1 80 0a40 40 0 1 1-80 0" /></defs>
                <text className="fill-ink text-[9px] font-medium uppercase">
                  <textPath href="#sello" textLength="248" lengthAdjust="spacing">{site.ringText} </textPath>
                </text>
              </svg>
              <span aria-hidden="true" className="absolute inset-[24%] grid place-items-center rounded-r-full bg-ink text-ground transition duration-500 ease-expo group-hover:scale-108 group-hover:bg-accent">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" className="w-[42%] transition duration-450 ease-expo group-hover:rotate-45"><path d="M4 12 12 4M5 4h7v7" /></svg>
              </span>
            </Link>
          )}
        </div>
      </div>
    </HeroStage>
  )
}
