'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { D_PATH } from '@/lib/shapes'
import { reducedMotion } from './ui'

/**
 * Cinta de texto entre la portada y la frase. Las letras recorren una ola que también se mueve:
 * al bajar o subir la página crece, acelera y cambia de sentido. Con el cursor encima se detiene.
 */
export function WaveBand({ phrases }: { phrases: string[] }) {
  const band = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [copies, setCopies] = useState(2)

  // Copias suficientes para cubrir el ancho sin huecos.
  useEffect(() => {
    const group = track.current!.children[0] as HTMLElement
    const fit = () => setCopies(Math.ceil((band.current?.offsetWidth ?? 0) / Math.max(1, group.offsetWidth)) + 1)
    const observer = new ResizeObserver(fit)
    observer.observe(band.current!)
    observer.observe(group)
    return () => observer.disconnect()
  }, [phrases])

  useEffect(() => {
    const box = band.current!
    const rail = track.current!
    const pieces = Array.from(rail.querySelectorAll<HTMLElement>('[data-piece]'))
    let centers: number[] = []
    let loop = 1
    let em = 16
    let width = 0

    let offset = 0
    let phase = 0
    let speed = 1
    let direction = 1
    let energy = 0
    let hovered = false
    let lastScroll = window.scrollY
    let lastTime = 0
    let frame = 0

    const draw = () => {
      const length = Math.max(em * 7.5, width * 0.46)
      const k = (Math.PI * 2) / length
      const height = em * 0.55 * (1 + energy * 0.7)
      rail.style.transform = `translate3d(${-offset}px,0,0)`
      pieces.forEach((piece, index) => {
        const x = centers[index] - offset
        if (x < -em * 2 || x > width + em * 2) return
        const angle = k * x - phase
        const turn = Math.atan(height * k * Math.cos(angle)) + (piece.dataset.piece === 'mark' ? x / (em * 0.5) : 0)
        piece.style.transform = `translate3d(0,${height * Math.sin(angle)}px,0) rotate(${turn}rad)`
      })
    }

    const measure = () => {
      em = parseFloat(getComputedStyle(rail).fontSize)
      width = box.offsetWidth
      loop = Math.max(1, (rail.children[0] as HTMLElement).offsetWidth)
      centers = pieces.map((piece) => piece.offsetLeft + piece.offsetWidth / 2)
      draw()
    }

    const step = (time: number) => {
      const seconds = Math.min(0.05, (time - lastTime) / 1000)
      lastTime = time
      const scrolled = window.scrollY - lastScroll
      lastScroll = window.scrollY
      if (scrolled) direction = Math.sign(scrolled)
      const push = Math.min(1, Math.abs(scrolled) / 40)
      energy += (push - energy) * Math.min(1, seconds * (push > energy ? 9 : 1.8))
      const target = hovered && energy < 0.05 ? 0 : direction * (1 + energy * 4)
      speed += (target - speed) * Math.min(1, seconds * 5)
      offset = (((offset + speed * em * 1.1 * seconds) % loop) + loop) % loop
      phase += seconds * 0.55
      draw()
      frame = requestAnimationFrame(step)
    }

    const resize = new ResizeObserver(measure)
    resize.observe(box)
    resize.observe(rail)
    // Solo se anima mientras está a la vista.
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (!entry.isIntersecting || reducedMotion()) return
      lastTime = performance.now()
      lastScroll = window.scrollY
      frame = requestAnimationFrame(step)
    }, { rootMargin: '80px' })
    view.observe(box)

    const onEnter = (event: PointerEvent) => { hovered = event.pointerType === 'mouse' }
    const onLeave = () => { hovered = false }
    box.addEventListener('pointerenter', onEnter)
    box.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      view.disconnect()
      box.removeEventListener('pointerenter', onEnter)
      box.removeEventListener('pointerleave', onLeave)
    }
  }, [copies, phrases])

  return (
    <div
      ref={band}
      className="relative z-1 overflow-hidden mask-[linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)] py-[1.35em] text-[clamp(2.125rem,5vw,5rem)] leading-none font-bold tracking-[-.01em] uppercase"
    >
      <p className="sr-only">{phrases.join(', ')}</p>
      <div ref={track} aria-hidden="true" className="relative flex w-max select-none">
        {Array.from({ length: copies }, (_, copy) => (
          <div key={copy} className="flex flex-none items-center whitespace-pre">
            {phrases.map((phrase, index) => (
              <Fragment key={index}>
                {Array.from(phrase, (letter, position) => (
                  <span key={position} data-piece="letter" className="inline-block origin-[50%_80%]">{letter}</span>
                ))}
                <span data-piece="mark" className="mx-[.5em] inline-block size-[.6em]">
                  <svg viewBox="0 0 100 100" className="block size-full fill-accent"><path d={D_PATH} /></svg>
                </span>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
