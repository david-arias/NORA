'use client'

import Link from 'next/link'
import { useRef, useState, useSyncExternalStore, useTransition } from 'react'
import { deleteMedia } from '@/app/admin/actions'
import { isVideoPath } from '@/lib/images/rules'
import type { MediaItem } from '@/lib/media'
import { Icon } from './icons'
import { dangerButton } from './ui'

type Item = MediaItem & { url: string; size: string; added: string }

const FILTERS = [
  { id: 'all', label: 'Todas', test: () => true },
  { id: 'used', label: 'En uso', test: (item: Item) => item.use !== null },
  { id: 'unused', label: 'Sin usar', test: (item: Item) => item.use === null },
] as const
const ORDERS = {
  recent: { label: 'Más recientes', compare: (a: Item, b: Item) => b.createdAt.localeCompare(a.createdAt) },
  heavy: { label: 'Más pesadas', compare: (a: Item, b: Item) => b.bytes - a.bytes },
  place: { label: 'Por lugar de uso', compare: (a: Item, b: Item) => (a.use?.label ?? '\uffff').localeCompare(b.use?.label ?? '\uffff', 'es') },
}

const VIEWS = [
  { id: 'grid', label: 'Cuadrícula' },
  { id: 'list', label: 'Lista' },
] as const
type View = (typeof VIEWS)[number]['id']
const VIEW_KEY = 'nora-media-vista'

/** La vista elegida se recuerda en este navegador. */
function useView(): [View, (view: View) => void] {
  const [chosen, setChosen] = useState<View | null>(null)
  const saved = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return localStorage.getItem(VIEW_KEY)
      } catch {
        return null
      }
    },
    () => null,
  )
  const choose = (view: View) => {
    setChosen(view)
    try {
      localStorage.setItem(VIEW_KEY, view)
    } catch {
      // Sin almacenamiento, la vista dura lo que dure la visita.
    }
  }
  return [chosen ?? (saved === 'list' ? 'list' : 'grid'), choose]
}

const format = (item: Item) => item.path.split('.').pop()!.toUpperCase()

const isVideo = (item: Item) => isVideoPath(item.path)

function Thumb({ item, className }: { item: Item; className: string }) {
  return isVideo(item) ? (
    <video src={item.url} muted playsInline preload="metadata" className={className} />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element -- miniatura del panel: no gasta transformaciones
    <img src={item.url} alt="" loading="lazy" className={className} />
  )
}

function UseBadge({ used }: { used: boolean }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-medium whitespace-nowrap ${
        used ? 'border-ocean-blue-500/60 bg-ocean-blue-200/90 text-ocean-blue-900' : 'border-iron-grey-600 bg-iron-grey-200/90 text-iron-grey-900'
      }`}
    >
      <Icon name={used ? 'published' : 'image'} className="size-4" />
      {used ? 'En uso' : 'Sin usar'}
    </span>
  )
}

function Place({ item }: { item: Item }) {
  return item.use ? (
    <Link href={item.use.href} title={item.use.label} className="line-clamp-2 py-1 font-medium">
      {item.use.label}
    </Link>
  ) : (
    <span className="py-1 font-medium">No se muestra</span>
  )
}

export function MediaLibrary({ items }: { items: Item[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all')
  const [order, setOrder] = useState<keyof typeof ORDERS>('recent')
  const [view, setView] = useView()
  const [target, setTarget] = useState<Item | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState('')
  const [pending, startTransition] = useTransition()
  const dialog = useRef<HTMLDialogElement>(null)

  const visible = items.filter(FILTERS.find(({ id }) => id === filter)!.test).sort(ORDERS[order].compare)

  function ask(item: Item) {
    setTarget(item)
    setError(null)
    setDone('')
    dialog.current?.showModal()
  }

  function remove() {
    if (!target) return
    setError(null)
    startTransition(async () => {
      try {
        const result = await deleteMedia(target.path, target.use !== null)
        if (!result.ok) return setError(result.error)
        dialog.current?.close()
        setDone(isVideo(target) ? 'Video borrado.' : 'Imagen borrada.')
      } catch {
        setError('No hay conexión. Vuelve a intentarlo.')
      }
    })
  }

  const trash = (item: Item) => (
    <button type="button" className={dangerButton} title="Eliminar" onClick={() => ask(item)}>
      <Icon name="trash" />
      <span className="sr-only">
        Eliminar {isVideo(item) ? 'video' : 'imagen'}: {item.use?.label ?? 'sin usar'}, {item.size}
      </span>
    </button>
  )

  if (items.length === 0) {
    return (
      <>
        <p role="status">{done}</p>
        <div className="pane grid justify-items-start gap-4 p-6 sm:p-8">
          <h2>Aún no hay imágenes</h2>
          <p className="text-muted">Se suben desde la ficha de cada proyecto o desde el contenido del sitio.</p>
          <Link className="button" href="/admin/proyectos">
            Ir a proyectos
          </Link>
        </div>
      </>
    )
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filtrar por uso" className="flex flex-wrap gap-2">
          {FILTERS.map(({ id, label, test }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={`min-h-11 rounded-full border px-4 transition-colors ${
                filter === id ? 'border-accent bg-ocean-blue-400/40' : 'border-white/15 bg-white/5 hover:bg-white/10'
              }`}
            >
              {label} <span className="text-iron-grey-900 tabular-nums">{items.filter(test).length}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Vista" className="flex gap-1 rounded-xl border border-white/15 bg-white/5 p-1">
            {VIEWS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                title={label}
                aria-pressed={view === id}
                onClick={() => setView(id)}
                className={`grid size-11 place-items-center rounded-lg transition-colors ${view === id ? 'bg-ocean-blue-400/60' : 'text-iron-grey-900 hover:bg-white/10'}`}
              >
                <Icon name={id} />
                <span className="sr-only">{label}</span>
              </button>
            ))}
          </div>
          <label className="field">
            <span className="sr-only">Ordenar</span>
            <select value={order} onChange={(event) => setOrder(event.target.value as keyof typeof ORDERS)}>
              {Object.entries(ORDERS).map(([id, { label }]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <p role="status" className={done ? '' : 'sr-only'}>
        {done}
      </p>

      {visible.length === 0 && (
        <p className="text-muted">{filter === 'unused' ? 'Todas las imágenes están en uso.' : 'Ninguna imagen está en uso.'}</p>
      )}
      {view === 'grid' && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-5">
          {visible.map((item) => (
            <li key={item.path} className="pane grid grid-rows-[auto_1fr] overflow-hidden">
              <a href={item.url} target="_blank" rel="noopener" className="relative block aspect-[4/3] bg-black/30">
                <Thumb item={item} className="absolute inset-0 size-full object-contain p-3" />
                <span className="sr-only">Abrir {isVideo(item) ? 'el video' : 'la imagen'} en otra pestaña: {item.use?.label ?? 'sin usar'}</span>
                <span className="absolute top-3 left-3">
                  <UseBadge used={item.use !== null} />
                </span>
              </a>
              <div className="flex items-start gap-3 p-4">
                <div className="grid flex-1">
                  <Place item={item} />
                  <span className="text-sm text-muted">
                    {format(item)}, {item.size}, {item.added}
                  </span>
                </div>
                {trash(item)}
              </div>
            </li>
          ))}
        </ul>
      )}
      {view === 'list' && visible.length > 0 && (
        <div className="pane overflow-hidden">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Imágenes subidas</caption>
            <thead className="border-b border-white/10 text-sm text-muted max-md:sr-only">
              <tr>
                {['Imagen', 'Dónde se usa', 'Estado', 'Formato', 'Peso', 'Subida'].map((title) => (
                  <th key={title} scope="col" className="px-3 py-3 font-medium first:pl-5">
                    {title}
                  </th>
                ))}
                <th scope="col">
                  <span className="sr-only">Eliminar</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.path} className="border-b border-white/8 transition-colors last:border-0 hover:bg-white/5">
                  <td className="w-20 py-2.5 pl-3 md:w-24 md:pl-5">
                    <a href={item.url} target="_blank" rel="noopener" className="block h-14 w-16 rounded-lg bg-black/35">
                      <Thumb item={item} className="size-full object-contain p-1" />
                      <span className="sr-only">Abrir {isVideo(item) ? 'el video' : 'la imagen'} en otra pestaña: {item.use?.label ?? 'sin usar'}</span>
                    </a>
                  </td>
                  <td className="px-3 py-2.5">
                    <Place item={item} />
                    <span className="block text-sm text-muted md:hidden">
                      {item.use ? 'En uso' : 'Sin usar'}, {item.size}, {item.added}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 max-md:hidden">
                    <UseBadge used={item.use !== null} />
                  </td>
                  <td className="px-3 py-2.5 max-md:hidden">{format(item)}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap tabular-nums max-md:hidden">{item.size}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-muted max-md:hidden">{item.added}</td>
                  <td className="w-14 py-2.5 pr-3 md:pr-5">{trash(item)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <dialog
        ref={dialog}
        role="alertdialog"
        aria-labelledby="media-title"
        aria-describedby="media-text"
        className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-[20px] border border-white/20 bg-yale-blue-100 p-6 text-ink shadow-2xl shadow-black backdrop:bg-black/70 backdrop:backdrop-blur-sm"
        onCancel={(event) => pending && event.preventDefault()}
      >
        {target && (
          <div className="grid gap-5">
            <Thumb item={target} className="h-44 w-full rounded-xl bg-black/40 object-contain p-2" />
            <div className="grid gap-2">
              <h2 id="media-title" className="flex items-center gap-2">
                {target.use && <Icon name="alert" className="size-6 text-danger" />}
                {`${target.use ? '' : '¿Eliminar '}${isVideo(target) ? 'este video' : 'esta imagen'}${target.use ? ' está en uso' : '?'}`.replace(/^e/, 'E')}
              </h2>
              <div id="media-text" className="grid gap-2">
                {target.use && (
                  <p>
                    <strong>{target.use.label}.</strong> {target.use.effect}
                  </p>
                )}
                <p className="text-muted">
                  {target.use
                    ? 'El archivo se borra y no se puede recuperar.'
                    : 'No aparece en ningún sitio. El archivo se borra y no se puede recuperar.'}
                </p>
              </div>
            </div>
            {error && (
              <p role="alert" className="notice notice-error">
                {error}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className="button button-quiet" autoFocus disabled={pending} onClick={() => dialog.current?.close()}>
                Cancelar
              </button>
              <button
                type="button"
                className="button border-danger/60 bg-danger/15 text-danger hover:bg-danger/25 hover:text-danger"
                disabled={pending}
                onClick={remove}
              >
                <Icon name="trash" />
                {pending ? 'Eliminando…' : target.use ? 'Eliminar de todos modos' : 'Eliminar'}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
