'use client'

import { useRef } from 'react'
import { Icon } from './icons'
import { ListActions } from './list-actions'
import { box, Card } from './ui'

export type MetadataDraft = {
  key: number
  label: string
  value: string
  kind: 'text' | 'link'
  is_public: boolean
}

export function MetadataEditor({ items, onChange }: { items: MetadataDraft[]; onChange: (items: MetadataDraft[]) => void }) {
  const nextKey = useRef(items.length)
  const update = (key: number, change: Partial<MetadataDraft>) =>
    onChange(items.map((item) => (item.key === key ? { ...item, ...change } : item)))

  return (
    <Card title="Datos extra" hint="Cliente, duración, enlace a la demo o lo que necesite cada proyecto.">
      {items.map((item, index) => (
        <fieldset key={item.key} className={box}>
          <legend className="sr-only">Dato {index + 1}</legend>
          <div className="grid items-end gap-4 sm:grid-cols-[1fr_1.6fr_8rem]">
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
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="check">
              <input
                type="checkbox"
                checked={item.is_public}
                onChange={(e) => update(item.key, { is_public: e.target.checked })}
              />
              Visible en el sitio
            </label>
            <ListActions items={items} index={index} name={item.label} onChange={onChange} />
          </div>
        </fieldset>
      ))}
      <button
        type="button"
        className="button button-quiet w-fit"
        onClick={() => onChange([...items, { key: nextKey.current++, label: '', value: '', kind: 'text', is_public: true }])}
      >
        <Icon name="plus" />
        Añadir dato
      </button>
    </Card>
  )
}
