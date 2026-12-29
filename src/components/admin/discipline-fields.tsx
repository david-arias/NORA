'use client'

import { ToolLogo } from '@/components/site/brand-logo'
import { Glyph } from '@/components/site/glyphs'
import { GLYPH_NAMES, GLYPHS, type GlyphName } from '@/lib/glyphs'
import { itemSlot, type BySlot, type Tool } from '@/lib/site'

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

/** Elige de la biblioteca. El orden en el sitio es el de la selección. */
export function ToolPicker({ value, tools, images, name, onChange, onManage }: {
  value: string[]
  tools: Tool[]
  images: BySlot<{ url: string }>
  name: string
  onChange: (tools: string[]) => void
  onManage: () => void
}) {
  const full = value.length >= 12
  return (
    <div role="group" aria-label={`Herramientas de ${name}`} className="grid gap-2">
      <span className="font-medium">Herramientas</span>
      <span className="text-[.9375rem] text-muted">Toca para elegir, hasta 12. En el sitio se ven como iconos y el nombre sale al pasar el cursor.</span>
      <div className="flex flex-wrap gap-1.5">
        {tools.filter((tool) => tool.name).map((tool) => {
          const chosen = value.includes(tool.id)
          return (
            <button
              key={tool.id}
              type="button"
              aria-pressed={chosen}
              disabled={full && !chosen}
              onClick={() => onChange(chosen ? value.filter((id) => id !== tool.id) : [...value, tool.id])}
              className={`${chip} inline-flex items-center gap-2 rounded-full px-3.5 text-[.9375rem] ${chosen ? on : off}`}
            >
              <ToolLogo tool={tool} url={images[itemSlot('tool', tool.id)]?.url ?? null} className="size-4.5" />
              {tool.name}
            </button>
          )
        })}
      </div>
      <button type="button" className="link-button w-fit" onClick={onManage}>Administrar la biblioteca de herramientas</button>
    </div>
  )
}
