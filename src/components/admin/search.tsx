'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { CONTENT_SECTIONS, sectionHref } from '@/lib/admin-sections'
import type { ProjectStatus } from '@/lib/types'
import { Icon, type IconName } from './icons'
import { STATUS } from './ui'

export type SearchProject = { id: string; title: string; status: ProjectStatus }
type Result = { href: string; label: string; note: string; icon: IconName; find: string }

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Busca proyectos y apartados del contenido. Se abre con la tecla / o con Ctrl o ⌘ + K. */
export function PanelSearch({ projects }: { projects: SearchProject[] }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as Element).closest?.('input, textarea, select, dialog')
      const shortcut = event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)
      if (!shortcut && (event.key !== '/' || typing)) return
      event.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const all: Result[] = [
    ...projects.map(({ id, title, status }) => ({
      href: `/admin/proyectos/${id}`, label: title, note: STATUS[status].label, icon: 'folder' as const, find: title,
    })),
    ...CONTENT_SECTIONS.map(({ id, label, find }) => ({
      href: sectionHref(id), label, note: 'Contenido del sitio', icon: id, find: `${label} ${find}`,
    })),
    { href: '/admin/mensajes', label: 'Mensajes', note: 'Contacto', icon: 'mensajes', find: 'mensajes respuestas formulario contacto correos bandeja pendientes contactados archivados' },
    { href: '/admin/media', label: 'Media', note: 'Imágenes', icon: 'media', find: 'media imágenes fotos archivos sin usar eliminar borrar' },
    { href: '/admin/proyectos/nuevo', label: 'Nuevo proyecto', note: 'Crear', icon: 'plus', find: 'nuevo proyecto crear añadir' },
  ]
  const words = plain(query).split(/\s+/).filter(Boolean)
  const results = words.length
    ? all.filter(({ find }) => words.every((word) => plain(find).includes(word))).slice(0, 8)
    : []
  const visible = open && words.length > 0

  function close() {
    setOpen(false)
    setQuery('')
    input.current?.blur()
  }

  return (
    <div
      className="relative w-full max-w-xl"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <Icon name="search" className="pointer-events-none absolute top-3 left-3.5 size-5 text-muted" />
      <input
        ref={input}
        type="search"
        role="combobox"
        aria-label="Buscar en el panel"
        aria-expanded={visible}
        aria-controls="panel-results"
        aria-activedescendant={visible && results[active] ? `panel-result-${active}` : undefined}
        autoComplete="off"
        placeholder="Buscar proyectos o textos"
        value={query}
        className="h-11 w-full rounded-xl border border-white/15 bg-white/5 pr-3 pl-11 text-ink placeholder:text-muted hover:border-white/25"
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value)
          setActive(0)
          setOpen(true)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') close()
          if (event.key === 'Enter') list.current?.querySelectorAll('a')[active]?.click()
          if ((event.key !== 'ArrowDown' && event.key !== 'ArrowUp') || !results.length) return
          event.preventDefault()
          setActive((active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
        }}
      />
      {visible && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 rounded-2xl border border-white/15 bg-yale-blue-100 p-2 shadow-2xl shadow-black">
          {results.length === 0 && <p className="px-3 py-2.5 text-muted" role="status">Nada coincide con «{query.trim()}».</p>}
          <ul ref={list} id="panel-results" role="listbox" aria-label="Resultados">
            {results.map(({ href, label, note, icon }, index) => (
              <li key={href} role="presentation">
                <Link
                  id={`panel-result-${index}`}
                  role="option"
                  aria-selected={index === active}
                  tabIndex={-1}
                  href={href}
                  onClick={close}
                  onMouseMove={() => setActive(index)}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 no-underline hover:text-ink ${index === active ? 'bg-white/10' : ''}`}
                >
                  <Icon name={icon} className="size-5 text-accent" />
                  <span className="flex-1 truncate">{label}</span>
                  <span className="text-sm text-muted">{note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
