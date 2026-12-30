'use client'

import { useState } from 'react'
import { ToolLogo } from '@/components/site/brand-logo'
import { IMAGE_TYPES } from '@/lib/images/rules'
import { itemSlot, type Brand, type BySlot, type Tool } from '@/lib/site'
import { teamLogo } from '@/lib/team-logos'
import { plainName, TOOL_LOGOS } from '@/lib/tools'
import { Icon } from './icons'
import { ListActions } from './list-actions'
import { prepareLogo } from './prepare-logo'
import { box } from './ui'
import { uploadSiteImage } from './upload-site-image'

const accept = [...Object.keys(IMAGE_TYPES), 'image/svg+xml'].join(',')
const fileName = (file: File) => {
  const name = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim().slice(0, 40)
  return name.charAt(0).toUpperCase() + name.slice(1)
}

type Item = Brand & Partial<Pick<Tool, 'band'>>
const COPY = {
  tool: { one: 'herramienta', add: 'Añadir herramienta', most: 60, empty: 'Aún no hay herramientas.' },
  team: { one: 'equipo', add: 'Añadir equipo', most: 40, empty: 'Aún no hay equipos: la sección no se muestra.' },
}

/**
 * Lista de marcas con logo. El logo se sube al elegirlo; el nombre, el orden y las opciones se
 * publican al guardar.
 */
export function BrandLibrary<T extends Item>({ kind, items, images, onChange }: {
  kind: 'tool' | 'team'
  items: T[]
  images: BySlot<{ url: string }>
  /** Recibe una función porque varias subidas pueden terminar a la vez. */
  onChange: (update: (items: T[]) => T[]) => void
}) {
  const [busy, setBusy] = useState<string[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const copy = COPY[kind]
  const free = copy.most - items.length

  const create = (name: string) =>
    ({ id: crypto.randomUUID(), name, color: false, ...(kind === 'tool' && { band: true }) }) as T
  const edit = (id: string, change: Partial<Item>) =>
    onChange((current) => current.map((item) => (item.id === id ? { ...item, ...change } : item)))

  async function upload(id: string, file: File) {
    setBusy((current) => [...current, id])
    try {
      const logo = await prepareLogo(file)
      const result = await uploadSiteImage(itemSlot(kind, id), logo.file, '')
      if (!result.ok) throw new Error(result.error)
      // Sin fondo transparente, la silueta sería un rectángulo.
      if (logo.opaque) edit(id, { color: true })
    } catch (error) {
      const reason = error instanceof Error && /[.]$/.test(error.message) ? error.message : 'No se pudo leer o subir la imagen.'
      setErrors((current) => [...current, `${file.name}: ${reason}`])
    } finally {
      setBusy((current) => current.filter((item) => item !== id))
    }
  }

  async function addFiles(files: File[]) {
    setErrors(files.length > free ? [`Solo caben ${copy.most}: el resto no se añadió.`] : [])
    const added = files.slice(0, free).map((file) => ({ file, item: create(fileName(file)) }))
    onChange((current) => [...current, ...added.map(({ item }) => item)])
    for (const { file, item } of added) await upload(item.id, file)
  }

  const known = new Set(items.map(({ name }) => plainName(name)))
  const suggestions = kind === 'tool' ? Object.keys(TOOL_LOGOS).filter((name) => !known.has(plainName(name))) : []

  return (
    <div className="grid gap-5">
      <div className="row-actions">
        <label className="button file-button">
          <Icon name="upload" />
          {busy.length > 0 ? 'Subiendo…' : 'Subir logos'}
          <input
            type="file"
            multiple
            accept={accept}
            disabled={busy.length > 0 || free <= 0}
            onChange={(event) => {
              const files = Array.from(event.target.files ?? [])
              event.target.value = ''
              if (files.length > 0) void addFiles(files)
            }}
          />
        </label>
        <button type="button" className="button button-quiet" disabled={free <= 0} onClick={() => onChange((current) => [...current, create('')])}>
          <Icon name="plus" />{copy.add}
        </button>
      </div>
      {suggestions.length > 0 && free > 0 && (
        <details>
          <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4">Añadir una conocida, con su logo incluido</summary>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {suggestions.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => onChange((current) => [...current, create(name)])}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 text-[.9375rem] transition-colors hover:border-white/25 hover:bg-white/10"
              >
                <ToolLogo tool={{ name, color: false }} url={null} className="size-4" />{name}
              </button>
            ))}
          </div>
        </details>
      )}
      <p className="text-[.9375rem] text-muted">
        SVG, PNG o WebP con fondo transparente. Puedes elegir varios a la vez: el margen vacío se recorta solo y el
        nombre sale del archivo. El logo se sube al momento; lo demás, al guardar.
      </p>
      {errors.length > 0 && <div role="alert" className="notice notice-error grid gap-1">{errors.map((error, index) => <p key={index}>{error}</p>)}</div>}

      {items.length === 0 ? <p className="text-muted">{copy.empty}</p> : (
        <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr))]">
          {items.map((item, index) => {
            const uploaded = images[itemSlot(kind, item.id)]?.url ?? null
            const url = uploaded ?? (kind === 'team' ? teamLogo(item.name)?.url ?? null : null)
            const name = item.name || `${copy.one} ${index + 1}`
            const loading = busy.includes(item.id)
            return (
              <li key={item.id} className={box}>
                <label className="file-button grid h-28 place-items-center rounded-xl border border-dashed border-white/20 bg-carbon-black-200 p-4 text-white transition-colors hover:border-accent" title={url ? 'Cambiar logo' : 'Subir logo'}>
                  {loading ? <span className="text-muted">Subiendo…</span>
                    : url || kind === 'tool' ? <ToolLogo tool={item} url={url} className={kind === 'team' ? 'h-16 w-44 max-w-full' : 'size-14'} />
                      : <span className="grid justify-items-center gap-1.5 text-muted"><Icon name="upload" />Subir logo</span>}
                  <span className="sr-only">{url ? 'Cambiar' : 'Subir'} logo de {name}</span>
                  <input
                    type="file"
                    accept={accept}
                    disabled={loading}
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      event.target.value = ''
                      setErrors([])
                      if (file) void upload(item.id, file)
                    }}
                  />
                </label>
                <label className="field">
                  Nombre
                  <input value={item.name} required maxLength={40} onChange={(event) => edit(item.id, { name: event.target.value })} />
                </label>
                <div className="grid">
                  {kind === 'tool' && (
                    <label className="check"><input type="checkbox" checked={item.band ?? false} onChange={(event) => edit(item.id, { band: event.target.checked })} />Sale en la cinta</label>
                  )}
                  {url && (
                    <label className="check"><input type="checkbox" checked={item.color} onChange={(event) => edit(item.id, { color: event.target.checked })} />Conservar sus colores</label>
                  )}
                </div>
                <ListActions
                  items={items}
                  index={index}
                  name={name}
                  disabled={loading}
                  onChange={(next) => onChange(() => next)}
                  onRemove={() => {
                    if (uploaded && !window.confirm(`¿Quitar «${name}»? Al guardar se borra también su logo.`)) return
                    onChange((current) => current.filter(({ id }) => id !== item.id))
                  }}
                />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
