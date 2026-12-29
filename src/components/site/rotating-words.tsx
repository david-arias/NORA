'use client'

import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from './ui'

const PAUSE = 1600

/** Palabras que se relevan de abajo arriba con un leve desenfoque. El hueco se ajusta a cada una. */
export function RotatingWords({ words }: { words: string[] }) {
  const [{ current, previous }, setTurn] = useState({ current: 0, previous: -1 })
  const [width, setWidth] = useState<number>()
  const box = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (words.length < 2 || reducedMotion()) return
    const timer = setInterval(() => {
      if (document.hidden) return
      setTurn((turn) => ({ current: (turn.current + 1) % words.length, previous: turn.current }))
    }, PAUSE)
    return () => clearInterval(timer)
  }, [words.length])

  // El tamaño de la letra cambia con la ventana y al cargar la tipografía.
  useEffect(() => {
    const word = box.current!.children[current] as HTMLElement
    const observer = new ResizeObserver(() => setWidth(word.offsetWidth))
    observer.observe(word)
    return () => observer.disconnect()
  }, [current])

  return (
    <>
      <span className="sr-only">{words.join(', ')}</span>
      <span
        ref={box}
        aria-hidden="true"
        style={{ width }}
        className="-mt-[.22em] -mb-[.1em] inline-grid overflow-hidden pt-[.22em] pb-[.1em] align-bottom transition-[width] duration-250 ease-expo"
      >
        {words.map((word, index) => (
          <span
            key={word}
            className={`col-start-1 row-start-1 justify-self-start whitespace-nowrap ${
              index === current
                ? 'transition duration-250 ease-expo'
                : index === previous
                  ? '-translate-y-full opacity-0 blur-[6px] transition duration-250 ease-expo'
                  : 'translate-y-full opacity-0 blur-[6px]'
            }`}
          >
            {word}
          </span>
        ))}
      </span>
    </>
  )
}
