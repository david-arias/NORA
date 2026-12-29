'use client'

import { Fragment, useEffect, useRef } from 'react'
import { D_PATH } from '@/lib/shapes'
import type { Beat } from '@/lib/statement'
import { reducedMotion } from './ui'

/** Formas que llenan la pantalla. `solid` es la parte de la forma que cubre seguro, desde su centro. */
const CLOVER = [30, 70].flatMap((x) => [30, 70].map((y) => `M${x - 30} ${y}a30 30 0 1 1 60 0a30 30 0 1 1-60 0Z`)).join('')
const SHAPES = [
  { d: CLOVER, solid: 0.8, turn: 45 },
  { d: D_PATH, solid: 1, turn: 0 },
  { d: CLOVER, solid: 0.8, turn: 0 },
]

/** Sitios donde aparecen los iconos, alrededor de la frase. */
const SPOTS = [
  'left-[2.5%] top-[11%]', 'right-[4%] bottom-[6%]', 'right-[2.5%] top-[12%]', 'left-[5%] bottom-[6%]',
]

const ENTER = 0.5
const SETTLE = 0.66
const FLOOD = 0.8
const OUTRO = 0.5

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
const easeOut = (x: number) => 1 - (1 - x) ** 4
const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2)
const spring = (x: number) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2

/**
 * Frase que se arma al bajar la página. Cada golpe entra grande, letra por letra, y encoge hasta su
 * lugar; entre golpes, una forma crece desde el texto y cambia el fondo. Los iconos aparecen alrededor
 * y siguen al cursor. Sin movimiento o sin JavaScript se ve la frase terminada.
 */
export function Statement({ text, beats, icons }: { text: string; beats: Beat[]; icons: React.ReactNode[] }) {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const lines = useRef<HTMLDivElement>(null)

  // Línea de tiempo: un golpe dura 1 y cada cambio de color, casi otro.
  const starts = beats.map((_, index) => index + beats.slice(0, index).filter((beat) => beat.glyph).length * FLOOD)
  const finale = beats.length + beats.filter((beat) => beat.glyph).length * FLOOD
  const total = finale + (beats.some((beat) => beat.glyph) ? FLOOD : 0) + OUTRO
  const glyphs = beats.flatMap((beat, index) => (beat.glyph ? [index] : []))
  const shown = icons.length > 0 ? Math.max(icons.length, beats.length) : 0
  const plan = JSON.stringify({ starts, glyphs, finale, total })

  useEffect(() => {
    if (reducedMotion()) return
    const { starts, glyphs, finale, total } = JSON.parse(plan) as { starts: number[]; glyphs: number[]; finale: number; total: number }
    const root = section.current!
    const view = stage.current!
    const quote = lines.current!
    const words = Array.from(quote.querySelectorAll<HTMLElement>('[data-word]')).map((node) => ({
      node,
      beat: Number(node.dataset.word),
      letters: Array.from(node.children) as HTMLElement[],
      first: 0, // posición de su primera letra dentro del golpe
      x: 0, y: 0, scale: 1,
    }))
    const groups = starts.map((_, beat) => words.filter((word) => word.beat === beat))
    const lengths = groups.map((group) => group.reduce((sum, word) => {
      word.first = sum
      return sum + word.letters.length
    }, 0))
    const marks = Array.from(quote.querySelectorAll<HTMLElement>('[data-mark]'))
    const floods = Array.from(view.querySelectorAll<SVGPathElement>('[data-flood]')).map((node, index) => ({
      node, start: (index < glyphs.length ? starts[glyphs[index]] + 1 : finale) - 0.12, x: 0, y: 0, size: 0,
    }))
    const figures = Array.from(view.querySelectorAll<HTMLElement>('[data-icon]'))

    let width = 0
    let height = 0
    let now = 0
    let last = 0
    let frame = 0

    const paint = () => {
      const active = starts.findLastIndex((start) => now >= start)
      const local = active < 0 ? 0 : now - starts[active]
      const dim = 1 - 0.86 * Math.min(clamp(local / 0.25), clamp((1 - local) / 0.28))

      for (const word of words) {
        const time = now - starts[word.beat]
        word.node.style.visibility = time > 0 ? 'visible' : 'hidden'
        if (time <= 0) continue
        const settle = easeInOut(clamp((time - SETTLE) / (1 - SETTLE)))
        word.node.style.transform =
          `translate3d(${word.x * (1 - settle)}px,${word.y * (1 - settle)}px,0) scale(${mix(word.scale, 1, settle)})`
        word.node.style.opacity = String(word.beat < active ? dim : 1)
        word.letters.forEach((letter, index) => {
          const delay = ((word.first + index) / lengths[word.beat]) * 0.55
          const enter = easeOut(clamp((time / ENTER - delay) / 0.45))
          letter.style.transform = enter === 1 ? '' : `translate3d(0,${(1 - enter) * 125}%,0) rotate(${(1 - enter) * 16}deg)`
        })
      }

      marks.forEach((mark, index) => {
        const time = now - starts[glyphs[index]]
        const pop = clamp((time - 0.8) / 0.3)
        mark.style.visibility = pop > 0 ? 'visible' : 'hidden'
        mark.style.opacity = String(glyphs[index] < active ? dim : 1)
        mark.style.transform = `rotate(${(1 - pop) * -200 + now * 40}deg) scale(${spring(pop)})`
      })

      let filled = 0
      for (const [index, flood] of floods.entries()) {
        const progress = clamp((now - flood.start) / FLOOD)
        if (progress > 0.7) filled = index + 1
        flood.node.style.display = progress > 0 ? '' : 'none'
        const shape = SHAPES[index % SHAPES.length]
        const size = progress === 1 ? flood.size : flood.size * progress ** 2.6
        flood.node.setAttribute('transform',
          `translate(${flood.x} ${flood.y}) rotate(${shape.turn + (1 - progress) * -130}) scale(${size / 100}) translate(-50 -50)`)
      }
      view.toggleAttribute('data-blue', filled % 2 === 1)
      view.toggleAttribute('data-done', now >= finale + FLOOD * 0.7)

      const span = finale / figures.length
      figures.forEach((figure, index) => {
        const time = now - index * span - 0.25
        // Ninguno se queda sobre la frase terminada.
        const life = Math.min(Math.max(1.5, span * 1.9), finale - index * span)
        const grow = clamp(time / 0.4)
        const leave = clamp((time - life) / 0.35)
        const visible = grow > 0 && leave < 1
        figure.style.visibility = visible ? 'visible' : 'hidden'
        if (!visible) return
        const side = index % 2 ? 1 : -1
        const travel = time / life - 0.5
        figure.style.transform =
          `translate3d(0,${travel * height * -0.09}px,0) rotate(${side * ((1 - grow) * 50 + travel * 14 + leave * 40)}deg) scale(${Math.max(0, spring(grow) * (1 - leave ** 2))})`
      })
    }

    const measure = () => {
      width = view.offsetWidth
      height = view.offsetHeight
      // El tamaño más grande con el que la frase completa cabe en la pantalla.
      let size = Math.min(width * 0.15, height * 0.17, 124)
      const fits = () => quote.offsetHeight <= height * 0.62 && words.every(({ node }) => node.parentElement!.offsetWidth <= quote.offsetWidth)
      do quote.style.fontSize = `${size}px`
      while (!fits() && (size *= 0.95) > 18)

      const left = quote.offsetLeft
      const top = quote.offsetTop
      for (const group of groups) {
        const gap = size * 0.24
        const line = group.reduce((sum, { node }) => sum + node.offsetWidth, gap * (group.length - 1))
        const widest = Math.max(...group.map(({ node }) => node.offsetWidth))
        const row = group[0].node.offsetHeight
        // En una línea si gana tamaño; si no, una palabra debajo de otra.
        const inline = (width * 0.86) / line
        const stacked = inline < 1.2 && group.length > 1
        const scale = Math.min(1.75, stacked ? Math.min((width * 0.86) / widest, (height * 0.6) / (row * group.length)) : inline)
        const ys = group.map(({ node }) => top + node.offsetTop + node.offsetHeight / 2)
        const middle = Math.min(height * 0.62, Math.max(height * 0.4, ys.reduce((sum, y) => sum + y, 0) / ys.length))
        let cursor = -line / 2
        group.forEach((word, index) => {
          const wide = word.node.offsetWidth
          const x = stacked ? 0 : (cursor + wide / 2) * scale
          const y = stacked ? (index - (group.length - 1) / 2) * row * scale : 0
          word.x = width / 2 + x - (left + word.node.offsetLeft + wide / 2)
          word.y = middle + y - ys[index]
          word.scale = scale
          cursor += wide + gap
        })
      }
      const end = words.at(-1)!.node
      floods.forEach((flood, index) => {
        const mark = marks[index]
        const node = mark ?? end
        flood.x = left + node.offsetLeft + node.offsetWidth * (mark ? 0.5 : 0.98)
        flood.y = top + node.offsetTop + node.offsetHeight * (mark ? 0.5 : 0.75)
        const reach = Math.hypot(Math.max(flood.x, width - flood.x), Math.max(flood.y, height - flood.y))
        flood.size = (reach * 2.08) / SHAPES[index % SHAPES.length].solid
      })
      paint()
    }

    // La frase empieza un poco antes de quedar fija, para no dejar la pantalla vacía.
    const target = () => {
      const box = root.getBoundingClientRect()
      const lead = innerHeight * 0.35
      return clamp((lead - box.top) / (box.height - height + lead)) * total
    }
    const step = (time: number) => {
      const seconds = Math.min(0.05, (time - last) / 1000)
      last = time
      const goal = target()
      const next = Math.abs(goal - now) < 0.001 ? goal : mix(now, goal, 1 - Math.exp(-seconds * 9))
      if (next !== now) {
        now = next
        paint()
      }
      frame = requestAnimationFrame(step)
    }

    const resize = new ResizeObserver(measure)
    resize.observe(view)
    now = target()
    measure()
    document.fonts?.ready.then(() => root.isConnected && measure())
    // Solo se anima mientras está a la vista.
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (!entry.isIntersecting) return
      now = target()
      last = performance.now()
      paint()
      frame = requestAnimationFrame(step)
    })
    seen.observe(root)
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      view.style.setProperty('--x', String((event.clientX / innerWidth) * 2 - 1))
      view.style.setProperty('--y', String((event.clientY / innerHeight) * 2 - 1))
    }
    root.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
      root.removeEventListener('pointermove', onPointer)
    }
  }, [plan, text, icons.length])

  // Medio alto de pantalla por golpe, con un tope para que una frase larga no se haga eterna.
  const length = Math.round(total * Math.min(52, 620 / total))

  return (
    <section
      ref={section}
      style={{ '--length': `${length}svh` } as React.CSSProperties}
      className="relative z-1 h-[calc(100svh+var(--length))] motion-reduce:h-auto"
    >
      <div
        ref={stage}
        data-done=""
        className="group/stage sticky top-0 h-svh overflow-clip motion-reduce:static motion-reduce:h-auto motion-reduce:py-28"
      >
        <svg aria-hidden="true" className="absolute inset-0 size-full motion-reduce:hidden">
          {[...glyphs, ...(glyphs.length > 0 ? [finale] : [])].map((key, index) => (
            <path key={key} data-flood="" d={SHAPES[index % SHAPES.length].d} style={{ display: 'none' }} className={index % 2 ? 'fill-ground' : 'fill-ocean-blue-500'} />
          ))}
        </svg>
        <p className="sr-only">{text}</p>
        <div aria-hidden="true" className="absolute inset-0 grid place-items-center select-none motion-reduce:static">
          <div
            ref={lines}
            className="relative w-[min(88vw,1180px)] text-center lg:w-[min(80vw,1180px)] text-[clamp(2rem,6.6vw,6.5rem)] leading-[1.06] font-bold tracking-[-.035em] text-balance uppercase"
          >
            {beats.map((beat, index) => (
              <Fragment key={index}>
                {beat.words.map((word, position) => (
                  <Fragment key={position}>
                    {/* La forma va pegada a su palabra: nunca empieza una línea. */}
                    <span className="whitespace-nowrap">
                      <span
                        data-word={index}
                        className={`inline-block [clip-path:inset(-.25em_-1em_-.12em)] ${word.accent ? 'transition-colors duration-700 group-data-done/stage:text-accent' : ''}`}
                      >
                        {Array.from(word.text, (letter, at) => (
                          <span key={at} className="inline-block origin-bottom-left">{letter}</span>
                        ))}
                      </span>
                      {beat.glyph && position === beat.words.length - 1 && (
                        <span data-mark="" className="mr-[.08em] ml-[.3em] inline-block size-[.66em] align-[.02em]">
                          <svg viewBox="0 0 100 100" className="block size-full overflow-visible fill-accent transition-colors duration-300 group-data-blue/stage:fill-white">
                            <path d={SHAPES[glyphs.indexOf(index) % SHAPES.length].d} />
                          </svg>
                        </span>
                      )}
                    </span>{' '}
                  </Fragment>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:static motion-reduce:mt-14 motion-reduce:flex motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-8">
          {Array.from({ length: shown }, (_, index) => (
            <div
              key={index}
              data-icon=""
              className={`invisible absolute size-[clamp(92px,12.5vw,190px)] motion-reduce:visible motion-reduce:static motion-reduce:size-24 ${SPOTS[index % SPOTS.length]} ${index >= icons.length ? 'motion-reduce:hidden' : ''}`}
            >
              <div
                className={`size-full transition-[translate] duration-700 ease-out ${index % 2
                  ? 'translate-x-[calc(var(--x,0)*26px)] translate-y-[calc(var(--y,0)*20px)]'
                  : 'translate-x-[calc(var(--x,0)*-18px)] translate-y-[calc(var(--y,0)*-14px)]'}`}
              >
                <div className="size-full animate-sway">
                  <div className="pointer-events-auto relative size-full drop-shadow-[0_18px_18px_rgb(0_0_0/.35)] transition-transform duration-600 ease-[cubic-bezier(.3,1.9,.5,1)] hover:scale-118 hover:rotate-12">
                    {icons[index % icons.length]}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
