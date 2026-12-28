'use client'

import { useRef } from 'react'
import { moveItem } from '@/lib/move-item'

export type MetadataDraft = {
  key: number
  label: string
  value: string
  kind: 'text' | 'link'
  is_public: boolean
}

export function MetadataEditor({
  items,
  onChange,
}: {
  items: MetadataDraft[]
  onChange: (items: MetadataDraft[]) => void
}) {
  const nextKey = useRef(items.length)
  const update = (key: number, change: Partial<MetadataDraft>) =>
    onChange(items.map((item) => (item.key === key ? { ...item, ...change } : item)))

  return (
    <section className="stack">
      <h2>Datos extra</h2>
      <p>Cliente, duración, enlace a la demo o lo que necesite cada proyecto.</p>
      {items.map((item, index) => (
        <fieldset key={item.key} className="extra">
          <legend className="sr-only">Dato {index + 1}</legend>
          <label className="field">
            Etiqueta
            <input value={item.label} required maxLength={60} onChange={(e) => update(item.key, { label: e.target.value })} />
          </label>
          <label className="field">
            Valor
            <input
              value={item.value}
              required
              maxLength={500}
              type={item.kind === 'link' ? 'url' : 'text'}
              pattern={item.kind === 'link' ? 'https://.*' : undefined}
              title={item.kind === 'link' ? 'Debe empezar por https://' : undefined}
              onChange={(e) => update(item.key, { value: e.target.value })}
            />
          </label>
          <label className="field">
            Tipo
            <select value={item.kind} onChange={(e) => update(item.key, { kind: e.target.value as 'text' | 'link' })}>
              <option value="text">Texto</option>
              <option value="link">Enlace</option>
            </select>
          </label>
          <label className="check">
            <input type="checkbox" checked={item.is_public} onChange={(e) => update(item.key, { is_public: e.target.checked })} />
            Visible en el sitio
          </label>
          <div className="row-actions">
            <button type="button" className="link-button" disabled={index === 0} onClick={() => onChange(moveItem(items, index, -1))}>
              Mover arriba<span className="sr-only"> {item.label}</span>
            </button>
            <button type="button" className="link-button" disabled={index === items.length - 1} onClick={() => onChange(moveItem(items, index, 1))}>
              Mover abajo<span className="sr-only"> {item.label}</span>
            </button>
            <button type="button" className="link-button danger" onClick={() => onChange(items.filter((other) => other.key !== item.key))}>
              Quitar<span className="sr-only"> {item.label}</span>
            </button>
          </div>
        </fieldset>
      ))}
      <button
        type="button"
        className="button button-quiet"
        onClick={() => onChange([...items, { key: nextKey.current++, label: '', value: '', kind: 'text', is_public: true }])}
      >
        Añadir dato
      </button>
    </section>
  )
}
