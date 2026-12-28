'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { D_PATH } from '@/lib/shapes'
import { button, reducedMotion } from './ui'

export type NavItem = { href: string; label: string }

/** Cabecera, menú a pantalla completa y transición entre páginas. */
export function Chrome({
  name,
  items,
  cta,
  note,
  children,
}: {
  name: string
  items: NavItem[]
  cta: NavItem | null
  note: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [turn, setTurn] = useState(0)
  const burger = useRef<HTMLButtonElement>(null)
  const curtain = useRef<HTMLDivElement>(null)
  const seed = useRef<HTMLDivElement>(null)
  const loader = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const main = useRef<HTMLDivElement>(null)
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
    document.documentElement.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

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
      await play(
        seed.current,
        [{ transform: 'scale(0) rotate(-90deg)' }, { transform: `scale(${reach / 38}) rotate(0deg)` }],
        { duration: 520, easing: 'cubic-bezier(.6,0,.2,1)' },
      )

      const arrival = new Promise<boolean>((resolve) => {
        arrived.current = () => resolve(true)
        setTimeout(() => resolve(false), 10_000)
      })
      setOpen(false)
      router.push(href)
      // La barra avanza mientras carga y solo se completa cuando la página está lista.
      void play(loader.current, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 })
      void play(bar.current, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(.85)' }], { duration: 2500, easing: 'cubic-bezier(.1,.8,.3,1)' })
      if (!(await arrival)) return window.location.assign(href)
      await play(bar.current, [{ transform: 'scaleX(1)' }], { duration: 220, easing: 'ease-out' })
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
          className={`relative mx-auto flex items-center justify-between gap-4 px-(--gutter) transition-[max-width,padding] duration-600 ease-expo *:pointer-events-auto *:relative ${scrolled ? 'max-w-[1080px] py-4' : 'max-w-[1360px] py-5'}`}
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
            {cta && <Link href={cta.href} className={`${button} max-md:hidden`}>{cta.label}</Link>}
            <button
              ref={burger}
              type="button"
              aria-expanded={open}
              aria-controls="menu"
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setOpen(!open)}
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
        className={`fixed inset-0 z-20 grid grid-cols-1 items-center gap-6 overflow-y-auto bg-carbon-black-100/80 px-(--gutter) pt-24 pb-8 backdrop-blur-[26px] backdrop-saturate-150 transition-[opacity,visibility] duration-400 md:grid-cols-[1.5fr_1fr] ${open ? 'visible opacity-100' : 'invisible opacity-0'}`}
      >
        <ul>
          {items.map((item, index) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={item === current ? 'page' : undefined}
                onPointerEnter={() => setTurn(index)}
                onFocus={() => setTurn(index)}
                className="flex items-baseline gap-5 text-[clamp(2.75rem,min(8.4vw,15vh),7.75rem)] leading-[1.12] font-bold tracking-[-.04em] text-ink no-underline transition duration-500 ease-expo hover:translate-x-4 hover:text-accent focus-visible:text-accent"
              >
                <span className="sr-only">{item.label}</span>
                <span aria-hidden="true" className="block overflow-hidden pr-[.06em]">
                  {[...item.label].map((letter, position) => (
                    <span
                      key={position}
                      style={{ transitionDelay: open ? `${80 + (index * 3 + position) * 28}ms` : '0ms' }}
                      className={`inline-block whitespace-pre transition-transform ease-expo ${open ? 'duration-700' : 'translate-y-[110%] duration-300'}`}
                    >
                      {letter}
                    </span>
                  ))}
                </span>
                {item === current && <span aria-hidden="true" className="h-[.235em] w-[.2em] self-center rounded-r-full bg-accent" />}
              </Link>
            </li>
          ))}
        </ul>
        <svg viewBox="0 0 100 100" aria-hidden="true" className="w-[min(100%,46vh)] justify-self-end overflow-visible max-md:hidden">
          <path d={D_PATH} className="origin-[50px_50px] fill-ocean-blue-500 transition-transform duration-800 ease-expo" style={{ transform: `rotate(${turn * 90}deg)` }} />
          <path d="M25 25H50A25 25 0 0 1 50 75H25Z" className="origin-[50px_50px] fill-carbon-black-100 transition-transform duration-800 ease-expo" style={{ transform: `rotate(${turn * -90}deg)` }} />
        </svg>
        {note && <p className="self-end text-muted md:col-span-2">{note}</p>}
      </nav>

      <div ref={main} id="contenido" tabIndex={-1} inert={open} className="outline-none">{children}</div>

      <div ref={curtain} hidden aria-hidden="true" className="fixed inset-0 z-50 overflow-hidden">
        <div ref={seed} className="absolute h-[100px] w-[85px] rounded-r-[50px] bg-action" />
        <div ref={loader} className="absolute inset-x-(--gutter) bottom-10 flex items-center gap-5 text-[1.625rem] font-bold opacity-0">
          {name}
          <span className="h-[3px] flex-1 bg-white/25"><span ref={bar} className="block h-full origin-left scale-x-0 bg-white" /></span>
        </div>
      </div>
    </div>
  )
}
