'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import type { CharacterArt } from '@/lib/character'
import type { GlyphName } from '@/lib/glyphs'
import type { LoaderArt } from '@/lib/loader'
import type { SiteLink } from '@/lib/site'
import { Character } from './character'
import { Glyph } from './glyphs'
import { CopyButton } from './copy-button'
import { paintKeyed } from './keyed-video'
import { loaderFade, startVideo, useLoaderVideo } from './loader-video'
import { button, quietPill, reducedMotion } from './ui'

export type NavItem = { href: string; label: string }
export type MenuFooter = { email: string; headline: string; availability: string; location: string; links: SiteLink[]; copyLabel: string }

const GLYPHS_BY_ITEM: GlyphName[] = ['estallido', 'molino', 'trebol', 'estrella', 'atomo']
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const pill = 'inline-flex min-h-11 items-center gap-2.5 rounded-3xl border border-iron-grey-400 px-4.5 py-2 text-ink no-underline'

/** Cabecera, menú a pantalla completa y transición entre páginas. */
export function Chrome({
  name,
  items,
  cta,
  footer,
  art,
  loader: { text: loaderText, art: loaderArt },
  children,
}: {
  name: string
  items: NavItem[]
  cta: NavItem | null
  footer: MenuFooter
  art: CharacterArt | null
  loader: { text: string; art: LoaderArt | null }
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [offsets, setOffsets] = useState<number[]>([])
  const list = useRef<HTMLUListElement>(null)
  const burger = useRef<HTMLButtonElement>(null)
  const curtain = useRef<HTMLDivElement>(null)
  const seed = useRef<HTMLDivElement>(null)
  const loader = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const main = useRef<HTMLDivElement>(null)
  const video = useLoaderVideo(loaderArt?.video ?? null)
  const runners = useRef<HTMLDivElement>(null)
  const picture = useRef<HTMLCanvasElement>(null)
  const busy = useRef(false)
  const arrived = useRef<(() => void) | null>(null)

  useEffect(() => {
    arrived.current?.()
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      burger.current?.focus()
    }
    // Las sangrías se midieron con otro ancho: se vuelve a la alineación recta.
    const onResize = () => setOffsets([])
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  /** Cada vez que se abre, los enlaces se escalonan de otra forma sin salirse de su columna. */
  function toggle() {
    if (!open && list.current) {
      const room = list.current.clientWidth
      setOffsets(Array.from(list.current.querySelectorAll('a'), (link) =>
        Math.round(Math.random() * Math.max(0, Math.min(room * 0.34, room - link.offsetWidth)))))
    }
    setOpen(!open)
  }

  function goToHash(hash: string) {
    setOpen(false)
    // Espera a que el menú libere el desplazamiento de la página.
    requestAnimationFrame(() => {
      const behavior = reducedMotion() ? 'auto' : 'smooth'
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
      if (target) target.scrollIntoView({ behavior })
      else window.scrollTo({ top: 0, behavior })
      window.history.replaceState(null, '', hash || window.location.pathname)
    })
  }

  async function travel(href: string, x: number, y: number) {
    if (!curtain.current || !seed.current || !loader.current || !bar.current) return router.push(href)
    busy.current = true
    const animations: Animation[] = []
    let stopPainting: (() => void) | undefined
    const play = (element: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const animation = element.animate(frames, { fill: 'forwards', ...options })
      animations.push(animation)
      return animation.finished
    }
    try {
      const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
      curtain.current.hidden = false
      seed.current.style.left = `${x - 42}px`
      seed.current.style.top = `${y - 50}px`
      router.prefetch(href)
      const started = startVideo(video.current)
      await play(
        seed.current,
        [{ transform: 'scale(0) rotate(-90deg)' }, { transform: `scale(${reach / 38}) rotate(0deg)` }],
        { duration: 520, easing: 'cubic-bezier(.6,0,.2,1)' },
      )

      // La barra avanza mientras carga y solo se completa cuando la página está lista.
      void play(loader.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 })
      void play(bar.current, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(.85)' }], { duration: 2500, easing: 'cubic-bezier(.1,.8,.3,1)' })
      setOpen(false)
      // Si el video no está listo enseguida, la transición sigue sin él.
      const running = await Promise.race([started, wait(300).then(() => false)])
      if (running && video.current && picture.current && runners.current && loaderArt) {
        stopPainting = paintKeyed(video.current, picture.current)
        void play(
          runners.current,
          [{ opacity: 0, transform: 'translateX(-35vw)' }, { opacity: 1, offset: 0.5 }, { opacity: 1, transform: 'translateX(0)' }],
          { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' },
        )
        // Se espera aquí, y no al final, para que la página nueva no gaste su entrada detrás de la cortina.
        await wait(loaderArt.seconds * 1000)
      }

      const arrival = new Promise<boolean>((resolve) => {
        arrived.current = () => resolve(true)
        setTimeout(() => resolve(false), 10_000)
      })
      router.push(href)
      if (!(await arrival)) return window.location.assign(href)
      const leave = running && runners.current
        ? play(runners.current, [{ transform: 'translateX(0)' }, { transform: 'translateX(100vw)' }], { duration: 560, easing: 'cubic-bezier(.6,0,.9,.5)' })
        : null
      await play(bar.current, [{ transform: 'scaleX(1)' }], { duration: 220, easing: 'ease-out' })
      if (leave) await wait(140)
      main.current?.focus({ preventScroll: true })
      await play(
        curtain.current,
        [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }],
        { duration: 480, easing: 'cubic-bezier(.7,0,.2,1)' },
      )
    } finally {
      arrived.current = null
      busy.current = false
      if (curtain.current) curtain.current.hidden = true
      stopPainting?.()
      video.current?.pause()
      animations.forEach((animation) => animation.cancel())
    }
  }

  function onClick(event: MouseEvent<HTMLElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as Element).closest('a')
    if (!link || link.target || link.origin !== window.location.origin || /^\/(admin|login)/.test(link.pathname)) return
    if (link.hash === '#contenido') return
    if (busy.current) return event.preventDefault()
    if (link.pathname === pathname) {
      event.preventDefault()
      goToHash(link.hash)
    } else if (reducedMotion()) {
      setOpen(false)
    } else {
      event.preventDefault()
      const box = link.getBoundingClientRect()
      // Con el teclado no hay coordenadas: parte del centro del enlace.
      const [x, y] = event.detail ? [event.clientX, event.clientY] : [box.x + box.width / 2, box.y + box.height / 2]
      void travel(link.pathname + link.search + link.hash, x, y)
    }
  }

  const current = items.findLast((item) => !item.href.includes('#') && (item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)))

  return (
    <div onClickCapture={onClick}>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
        <div
          className={`relative mx-auto flex items-center justify-between gap-4 px-(--gutter) transition-[max-width,padding] duration-600 ease-expo *:pointer-events-auto *:relative ${open ? 'max-w-[100vw] py-5' : scrolled ? 'max-w-[1080px] py-4' : 'max-w-[1360px] py-5'}`}
        >
          <span
            aria-hidden="true"
            className={`absolute! inset-x-[clamp(8px,2vw,28px)] inset-y-2 rounded-full glass transition duration-500 ease-expo ${scrolled && !open ? 'opacity-100' : 'scale-x-[1.06] opacity-0'}`}
          />
          <Link href="/" className="group inline-flex min-h-12 items-center gap-3 text-[1.375rem] font-bold tracking-[-.02em] text-ink no-underline hover:text-ink">
            <span aria-hidden="true" className="h-7 w-6 rounded-r-full bg-accent transition duration-600 ease-expo group-hover:rotate-90" />
            {name}
          </Link>
          <div className="flex items-center gap-2">
            {cta && <Link href={cta.href} className={`${button} max-md:hidden ${open ? 'invisible opacity-0' : ''}`}>{cta.label}</Link>}
            <button
              ref={burger}
              type="button"
              aria-expanded={open}
              aria-controls="menu"
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              onClick={toggle}
              className="group grid size-[52px] place-content-center gap-[9px]"
            >
              <span className={`h-[3px] w-[30px] bg-ink transition-all duration-450 ease-expo ${open ? 'translate-y-1.5 rotate-45' : ''}`} />
              <span className={`h-[3px] justify-self-end bg-ink transition-all duration-450 ease-expo ${open ? 'w-[30px] -translate-y-1.5 -rotate-45' : 'w-5 group-hover:w-[30px]'}`} />
            </button>
          </div>
        </div>
      </header>

      <nav
        id="menu"
        aria-label="Principal"
        inert={!open}
        className={`fixed inset-0 z-20 flex flex-col overflow-x-clip overflow-y-auto bg-ground px-(--gutter) pt-24 transition-[clip-path,visibility] ease-[cubic-bezier(.76,0,.18,1)] ${open ? 'visible duration-750 [clip-path:inset(0)]' : 'invisible duration-500 [clip-path:inset(0_0_100%)]'}`}
      >
        <div className="relative flex flex-1 flex-col landscape:justify-center">
          <ul ref={list} className="relative z-1 shrink-0 landscape:w-[56%]">
            {items.map((item, index) => (
              <li key={item.href} style={{ paddingLeft: offsets[index] ?? 0 }}>
                <Link
                  href={item.href}
                  aria-current={item === current ? 'page' : undefined}
                  className="group flex w-fit max-w-full items-center gap-[.32em] text-[clamp(2.5rem,min(6.3vw,14.5svh),7.5rem)] portrait:text-[clamp(2.25rem,11vw,6.5rem)] leading-[1.13] font-bold tracking-[-.045em] text-ink uppercase no-underline transition-colors duration-300 hover:text-accent focus-visible:text-accent"
                >
                  <span className="sr-only">{item.label}</span>
                  <span aria-hidden="true" className="block overflow-hidden pr-[.06em]">
                    {[...item.label].map((letter, position) => (
                      <span
                        key={position}
                        style={{ transitionDelay: open ? `${260 + (index * 3 + position) * 24}ms` : '0ms' }}
                        className={`inline-block whitespace-pre transition-transform ease-expo ${open ? 'duration-800' : 'translate-y-[115%] duration-300'}`}
                      >
                        {letter}
                      </span>
                    ))}
                  </span>
                  <span
                    aria-hidden="true"
                    style={{ transitionDelay: open ? `${520 + index * 70}ms` : '0ms' }}
                    className={`shrink-0 transition-transform ease-expo ${open ? 'duration-900' : 'scale-0 -rotate-180 duration-200'}`}
                  >
                    <span className="block transition-transform duration-700 ease-expo group-hover:scale-125 group-hover:rotate-180 group-focus-visible:scale-125 group-focus-visible:rotate-180">
                      <Glyph
                        name={item === current ? 'd' : GLYPHS_BY_ITEM[index % GLYPHS_BY_ITEM.length]}
                        className={`size-[.52em] ${item === current || index % 2 === 0 ? 'text-accent' : 'text-ink'} group-hover:text-accent`}
                      />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="pointer-events-none relative min-h-[min(78vw,42svh)] flex-1 [container-type:size] landscape:absolute landscape:inset-y-0 landscape:-top-24 landscape:right-[calc(var(--gutter)*-.6)] landscape:w-[54%]">
            <div className="absolute bottom-0 left-1/2 aspect-square w-[130cqmin] -translate-x-1/2 rounded-full bg-radial from-ocean-blue-300/55 to-transparent to-65%" />
            <div
              style={{ aspectRatio: art?.ratio ?? 1 }}
              className={`absolute bottom-0 left-1/2 h-[min(110cqh,112cqw)] -translate-x-1/2 transition-transform ease-expo ${open ? 'delay-200 duration-1200' : 'translate-y-[18%] duration-500'}`}
            >
              <Character art={art} active={open} optimize />
            </div>
          </div>
        </div>

        <div className="relative z-1 flex shrink-0 flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-iron-grey-400 bg-ground py-5">
          {footer.email ? (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
              <a href={`mailto:${footer.email}`} className="text-[clamp(1.375rem,3.4vw,3.25rem)] leading-tight font-bold tracking-[-.035em] break-all text-ink no-underline transition-colors hover:text-accent">
                {footer.email}
              </a>
              <CopyButton text={footer.email} label={footer.copyLabel} className={quietPill} />
            </div>
          ) : (
            <p className="text-[clamp(1.25rem,2.2vw,2rem)] leading-tight font-bold tracking-[-.025em]">{footer.headline}</p>
          )}
          <ul className="flex flex-wrap items-center gap-2">
            {footer.availability && (
              <li className={pill}><span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />{footer.availability}</li>
            )}
            {footer.location && <li className={pill}>{footer.location}</li>}
            {footer.links.map(({ label, url }) => (
              <li key={url}><a href={url} rel="me noopener" className={`${pill} transition-colors hover:border-accent hover:text-accent`}>{label}</a></li>
            ))}
            {cta && <li><Link href={cta.href} className={button}>{cta.label}</Link></li>}
          </ul>
        </div>
      </nav>

      <div ref={main} id="contenido" tabIndex={-1} inert={open} className="outline-none">{children}</div>

      <div ref={curtain} hidden aria-hidden="true" className="fixed inset-0 z-50 overflow-hidden">
        <div ref={seed} style={{ backgroundColor: loaderArt?.color }} className="absolute h-[100px] w-[85px] rounded-r-[50px] bg-action" />
        {loaderArt && (
          <div className="absolute inset-x-0 top-0 bottom-24 grid place-items-center">
            <div
              ref={runners}
              style={{ '--size': `${loaderArt.size}vw` } as CSSProperties}
              className={`relative w-[min(var(--size),130svh)] opacity-0 portrait:w-[min(calc(var(--size)*1.8),100vw)] ${loaderFade}`}
            >
              <video ref={video} muted loop playsInline preload="auto" tabIndex={-1} className="block h-auto w-full" />
              <canvas ref={picture} className="absolute inset-0 size-full opacity-0" />
            </div>
          </div>
        )}
        <div ref={loader} style={{ color: loaderArt?.ink }} className="absolute inset-x-(--gutter) bottom-10 flex items-center gap-5 text-[1.625rem] font-bold opacity-0">
          {loaderText}
          <span className="relative h-[3px] flex-1 before:absolute before:inset-0 before:bg-current before:opacity-25"><span ref={bar} className="relative block h-full origin-left [transform:scaleX(0)] bg-current" /></span>
        </div>
      </div>
    </div>
  )
}
