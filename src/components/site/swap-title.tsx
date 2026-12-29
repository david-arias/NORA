'use client'

import { Fragment, useEffect, useRef, useState } from 'react'
import { GLYPH_NAMES, GLYPHS } from '@/lib/glyphs'
import { Glyph } from './glyphs'
import { bigTitle, reducedMotion } from './ui'

const EVERY = 1100
const SHOWN = 720
// Las de línea fina no se leen como una letra.
const SOLID = GLYPH_NAMES.filter((name) => !('line' in GLYPHS[name]))

/** Título subrayado en el que, por turnos, una forma ocupa el sitio de una letra. */
export function SwapTitle({ text, id, as: Tag = 'h2', fontSize }: { text: string; id?: string; as?: 'h1' | 'h2'; fontSize?: string }) {
  const title = useRef<HTMLHeadingElement>(null)
  const [swap, setSwap] = useState<{ at: number; glyph: number } | null>(null)
  const words = text.split(/\s+/).filter(Boolean)
  const starts = words.map((_, index) => words.slice(0, index).reduce((sum, word) => sum + [...word].length, 0))

  useEffect(() => {
    if (reducedMotion()) return
    const letters = [...text.replace(/\s+/g, '')].flatMap((letter, index) => (/[\p{L}\p{N}]/u.test(letter) ? [index] : []))
    if (letters.length < 2) return
    let turn = 0
    let last = -1
    let back: ReturnType<typeof setTimeout>
    let timer: ReturnType<typeof setInterval> | undefined
    const next = () => {
      if (document.hidden) return
      const options = letters.filter((index) => index !== last)
      last = options[Math.floor(Math.random() * options.length)]
      setSwap({ at: last, glyph: turn++ % SOLID.length })
      back = setTimeout(() => setSwap(null), SHOWN)
    }
    const seen = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry.isIntersecting) timer = setInterval(next, EVERY)
    })
    seen.observe(title.current!)
    return () => {
      seen.disconnect()
      clearInterval(timer)
      clearTimeout(back)
    }
  }, [text])

  return (
    <Tag ref={title} id={id} style={{ fontSize }} className={`${bigTitle} ${Tag === 'h2' ? 'reveal' : 'animate-rise'} w-fit max-w-full border-b-[clamp(4px,.09em,12px)] border-accent pb-[.12em]`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <Fragment key={index}>
            <span className="inline-block max-w-full">
              {[...word].map((letter, position) => {
                const swapped = swap?.at === starts[index] + position
                return (
                  <span key={position} className="relative inline-block">
                    <span className={swapped ? 'opacity-0' : undefined}>{letter}</span>
                    {swapped && (
                      <span className="absolute inset-0 grid animate-swap-in place-items-center text-accent">
                        <Glyph name={SOLID[swap.glyph]} className="w-[min(.66em,100%)]" />
                      </span>
                    )}
                  </span>
                )
              })}
            </span>{' '}
          </Fragment>
        ))}
      </span>
    </Tag>
  )
}
