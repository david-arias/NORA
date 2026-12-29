'use client'

import { useRef } from 'react'
import type { Highlight } from '@/lib/types'
import { Icon } from './icons'
import { ListActions } from './list-actions'
import { box, Card } from './ui'

const MAX = 8
export type HighlightDraft = Highlight & { key: number }

export function HighlightsEditor({ items, onChange }: { items: HighlightDraft[]; onChange: (items: HighlightDraft[]) => void }) {
  const nextKey = useRef(items.length)
  const update = (key: number, change: Partial<Highlight>) =>
    onChange(items.map((item) => (item.key === key ? { ...item, ...change } : item)))

  return (
    <Card title="Claves de la solución" hint="Opcional. Tarjetas con lo más importante que hiciste, junto al texto de la solución. Quedan mejor entre 3 y 6.">
      {items.map((item, index) => (
        <fieldset key={item.key} className={box}>
          <legend className="sr-only">Clave {index + 1}</legend>
          <label className="field">
            Título
            <input value={item.title} required maxLength={50} onChange={(e) => update(item.key, { title: e.target.value })} />
          </label>
          <label className="field">
            Texto
            <textarea rows={2} value={item.text} maxLength={220} onChange={(e) => update(item.key, { text: e.target.value })} />
          </label>
          <ListActions items={items} index={index} name={item.title || `la clave ${index + 1}`} onChange={onChange} />
        </fieldset>
      ))}
      {items.length < MAX && (
        <button type="button" className="button button-quiet w-fit" onClick={() => onChange([...items, { key: nextKey.current++, title: '', text: '' }])}>
          <Icon name="plus" />
          Añadir clave
        </button>
      )}
    </Card>
  )
}
