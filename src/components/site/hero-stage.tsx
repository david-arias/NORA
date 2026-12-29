'use client'

import { useEffect, useRef } from 'react'
import { reducedMotion } from './ui'

/**
 * Escenario de la portada. Las imágenes quedan fijas detrás del texto, siguen un poco al cursor,
 * suben despacio al bajar la página y se apagan junto con el texto.
 */
export function HeroStage({
  main,
  second,
  children,
}: {
  main: React.ReactNode
  second: React.ReactNode
  children: React.ReactNode
}) {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let frame = 0
    const paint = () => {
      frame = 0
      const y = window.scrollY
      const progress = Math.min(1, Math.max(0, y / (section.current!.offsetHeight * 0.75)))
      const opacity = String(1 - progress * progress * (3 - 2 * progress))
      stage.current!.style.opacity = opacity
      text.current!.style.opacity = opacity
      // Apagado, deja de animarse y sus enlaces no reciben el foco.
      stage.current!.style.visibility = progress === 1 ? 'hidden' : ''
      text.current!.style.visibility = progress === 1 ? 'hidden' : ''
      stage.current!.style.setProperty('--scroll', reducedMotion() ? '0' : String(y))
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(paint)
    }
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || reducedMotion()) return
      stage.current?.style.setProperty('--x', String((event.clientX / innerWidth) * 2 - 1))
      stage.current?.style.setProperty('--y', String((event.clientY / innerHeight) * 2 - 1))
    }
    paint()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return (
    <section ref={section} className="relative flex min-h-[max(100svh,680px)] flex-col overflow-x-clip max-lg:pb-[min(105vw,480px)]">
      <div
        ref={stage}
        className="pointer-events-none z-0 max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 max-lg:h-[min(150vw,680px)] max-lg:overflow-hidden lg:fixed lg:inset-0"
      >
        <div className="absolute right-[-6vw] bottom-[-8%] h-[92%] w-[96vw] translate-y-[calc(var(--scroll,0)*-.034px)] lg:top-20 lg:right-[max(0px,calc(50vw-790px))] lg:bottom-auto lg:h-[min(78vw,1000px)] lg:w-[62vw] lg:max-w-[1000px]">
          <div className="size-full translate-x-[calc(var(--x,0)*10px)] translate-y-[calc(var(--y,0)*7px)] transition-[translate] duration-900 ease-out">
            <div className="size-full animate-fall"><div className="relative size-full animate-bob">{main}</div></div>
          </div>
        </div>
        <div className="absolute bottom-[8%] left-[2vw] z-1 aspect-[10/7] w-[46vw] max-w-[280px] translate-y-[calc(var(--scroll,0)*-.097px)] rotate-[calc(var(--scroll,0)*-.0041deg)] lg:top-[52vh] lg:bottom-auto lg:left-[60vw] lg:w-[25vw] lg:max-w-[520px]">
          <div className="size-full translate-x-[calc(var(--x,0)*22px)] translate-y-[calc(var(--y,0)*14px)] transition-[translate] duration-700 ease-out">
            <div className="size-full animate-fall [animation-delay:350ms]"><div className="relative size-full origin-[45%_50%] animate-sway">{second}</div></div>
          </div>
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-ground from-0% via-transparent via-45% to-transparent lg:bg-linear-to-r lg:from-ground/85 lg:from-5% lg:via-ground/35 lg:via-45% lg:to-transparent lg:to-65%" />
      </div>
      <div ref={text} className="relative z-2 flex flex-1 flex-col">{children}</div>
    </section>
  )
}
