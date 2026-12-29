'use client'

import { useRef } from 'react'
import { Glyph } from '@/components/site/glyphs'
import { GLYPH_NAMES, GLYPHS } from '@/lib/glyphs'

/** Cuadro de texto con una paleta que inserta formas en el punto donde está el cursor. */
export function IconText({ label, hint, value, rows, max, onChange }: {
  label: string
  hint: string
  value: string
  rows: number
  max?: number
  onChange: (value: string) => void
}) {
  const area = useRef<HTMLTextAreaElement>(null)

  function insert(token: string) {
    const node = area.current!
    const { selectionStart: from, selectionEnd: to } = node
    const before = value.slice(0, from)
    const piece = `${before && !/\s$/.test(before) ? ' ' : ''}${token}`
    const next = before + piece + value.slice(to)
    if (max && next.length > max) return
    onChange(next)
    // El cursor vuelve detrás del icono cuando el texto nuevo ya está en pantalla.
    requestAnimationFrame(() => {
      node.focus()
      node.setSelectionRange(from + piece.length, from + piece.length)
    })
  }

  return (
    <div className="grid gap-2.5">
      <label className="field">
        <span>{label}<small>{hint}</small></span>
        <textarea ref={area} rows={rows} maxLength={max} value={value} onChange={(event) => onChange(event.target.value)} />
      </label>
      <div role="group" aria-label={`Insertar un icono en ${label.toLowerCase()}`} className="flex flex-wrap gap-1.5">
        {GLYPH_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            title={`${GLYPHS[name].label}  :${name}:`}
            onClick={() => insert(`:${name}:`)}
            className="grid size-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-accent transition-colors hover:border-white/25 hover:bg-white/10"
          >
            <Glyph name={name} className="size-5 animate-none" />
            <span className="sr-only">{GLYPHS[name].label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
