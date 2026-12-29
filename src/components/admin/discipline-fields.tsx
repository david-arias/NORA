'use client'

import { useState } from 'react'
import { Glyph } from '@/components/site/glyphs'
import { GLYPH_NAMES, GLYPHS, type GlyphName } from '@/lib/glyphs'
import { TOOL_LOGOS, toolLogo } from '@/lib/tools'

const chip = 'min-h-11 border transition-colors'
const on = 'border-accent bg-ocean-blue-400/40'
const off = 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'

export function GlyphPicker({ value, name, onChange }: { value: GlyphName; name: string; onChange: (glyph: GlyphName) => void }) {
  return (
    <div role="group" aria-label={`Icono de ${name}`} className="grid gap-2">
      <span className="font-medium">Icono</span>
      <div className="flex flex-wrap gap-1.5">
        {GLYPH_NAMES.map((glyph) => (
          <button
            key={glyph}
            type="button"
            aria-pressed={glyph === value}
            title={GLYPHS[glyph].label}
            onClick={() => onChange(glyph)}
            className={`${chip} grid w-11 place-items-center rounded-xl ${glyph === value ? `${on} text-white` : `${off} text-accent`}`}
          >
            <Glyph name={glyph} className="size-5 animate-none" />
            <span className="sr-only">{GLYPHS[glyph].label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const split = (text: string) => text.split(',').map((tool) => tool.trim()).filter(Boolean)

export function ToolsField({ value, onChange }: { value: string[]; onChange: (tools: string[]) => void }) {
  const [text, setText] = useState(value.join(', '))
  const change = (next: string) => {
    setText(next)
    onChange(split(next))
  }
  const has = (name: string) => value.some((tool) => toolLogo(tool) === TOOL_LOGOS[name])
  return (
    <div className="grid gap-2.5">
      <label className="field">
        <span>Herramientas<small>Separadas por comas, hasta 8. Las de la lista salen con su logotipo; las demás, con su nombre.</small></span>
        <input value={text} onChange={(event) => change(event.target.value)} />
      </label>
      <details>
        <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4">Elegir de la lista</summary>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {Object.entries(TOOL_LOGOS).map(([name, logo]) => (
            <button
              key={name}
              type="button"
              aria-pressed={has(name)}
              onClick={() => change((has(name) ? value.filter((tool) => toolLogo(tool) !== logo) : [...value, name]).join(', '))}
              className={`${chip} inline-flex items-center gap-2 rounded-full px-3.5 text-[.9375rem] ${has(name) ? on : off}`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current"><path d={logo} /></svg>
              {name}
            </button>
          ))}
        </div>
      </details>
    </div>
  )
}
