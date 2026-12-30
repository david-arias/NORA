'use client'

import { useState, type KeyboardEvent } from 'react'
import type { GlyphName } from '@/lib/glyphs'
import { Glyph } from './glyphs'
import { longestWord } from './ui'

type Item = { id: string; title: string; glyph: GlyphName; panel: React.ReactNode }

const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/** En pantallas anchas, tarjetas que abren su detalle al lado. En las demás, todos los detalles seguidos. */
export function Bento({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState(0)

  const word = longestWord(...items.map(({ title }) => title))

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = STEP[event.key]
    if (!step) return
    event.preventDefault()
    const next = (active + step + items.length) % items.length
    setActive(next)
    event.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')[next].focus()
  }

  return (
    <div className="grid gap-3.5 lg:grid-cols-2">
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} style={{ '--word': word } as React.CSSProperties} className="hidden auto-rows-[minmax(clamp(180px,17vw,280px),1fr)] grid-cols-2 gap-3.5 lg:grid">
        {items.map((item, index) => {
          const selected = index === active
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`disciplina-${index}`}
              aria-selected={selected}
              aria-controls={`detalle-${index}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              className={`reveal @container flex flex-col items-start justify-between gap-6 rounded-[26px] border p-6 text-left transition duration-400 ease-expo hover:-translate-y-1 ${items.length % 2 ? 'first:col-span-2' : ''} ${selected ? 'border-action bg-action' : 'border-iron-grey-300 bg-surface hover:border-ink'}`}
            >
              <Glyph name={item.glyph} className={`size-13 transition-colors duration-400 ${selected ? 'text-white' : 'text-accent'}`} />
              <span className="w-full text-[min(clamp(1.3rem,2.1vw,2.125rem),calc(150cqi/var(--word)))] leading-[.98] font-bold tracking-[-.035em] text-balance [overflow-wrap:anywhere] uppercase">{item.title}</span>
            </button>
          )
        })}
      </div>
      <div className="grid gap-3.5 lg:min-h-[clamp(540px,44vw,720px)]">
        {items.map((item, index) => (
          <div
            key={item.id}
            role="tabpanel"
            id={`detalle-${index}`}
            aria-labelledby={`disciplina-${index}`}
            className={`flex lg:animate-rise ${index === active ? '' : 'lg:hidden'}`}
          >
            {item.panel}
          </div>
        ))}
      </div>
    </div>
  )
}
