'use client'

import { useRef, useState, useTransition } from 'react'
import { deleteMessage, setMessageStatus } from '@/app/admin/actions'
import { MESSAGE_STATUS, callLink, replyLink, whatsappLink, type ContactMessage, type MessageStatus } from '@/lib/contact'
import { Icon } from './icons'
import { dangerButton } from './ui'

type Item = ContactMessage & { ago: string; date: string }
type Filter = MessageStatus | 'all'

const STATUSES = Object.keys(MESSAGE_STATUS) as MessageStatus[]
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  ...STATUSES.map((id) => ({ id, label: MESSAGE_STATUS[id].plural })),
]
const DOT: Record<MessageStatus, string> = {
  new: 'bg-accent',
  pending: 'border-2 border-accent',
  contacted: 'bg-iron-grey-800',
  archived: 'border border-iron-grey-700',
}

/** Bandeja de respuestas del formulario: filtrar por estado, cambiarlo, responder y borrar. */
export function MessageInbox({ items }: { items: Item[] }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [target, setTarget] = useState<Item | null>(null)
  const [done, setDone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const dialog = useRef<HTMLDialogElement>(null)

  const visible = items.filter(({ status }) => filter === 'all' || status === filter)

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>, success: string) {
    setError(null)
    setDone('')
    start(async () => {
      try {
        const result = await action()
        if (!result.ok) return setError(result.error)
        dialog.current?.close()
        setDone(success)
      } catch {
        setError('No hay conexión. Vuelve a intentarlo.')
      }
    })
  }

  if (items.length === 0) {
    return (
      <div className="pane grid justify-items-start gap-3 p-6 sm:p-8">
        <p role="status" className="empty:hidden">{done}</p>
        <h2>Aún no hay mensajes</h2>
        <p className="text-muted">Cuando alguien envíe el formulario de contacto, su respuesta aparecerá aquí.</p>
        <a className="button button-quiet" href="/contacto" target="_blank" rel="noopener"><Icon name="external" />Ver el formulario</a>
      </div>
    )
  }
  return (
    <div className="grid gap-5">
      <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={`min-h-11 rounded-full border px-4 transition-colors ${
              filter === id ? 'border-accent bg-ocean-blue-400/40' : 'border-white/15 bg-white/5 hover:bg-white/10'
            }`}
          >
            {label}{' '}
            <span className="text-iron-grey-900 tabular-nums">{id === 'all' ? items.length : items.filter(({ status }) => status === id).length}</span>
          </button>
        ))}
      </div>
      <p role="status" className="text-muted empty:hidden">{done}</p>
      {error && !target && <p role="alert" className="notice notice-error">{error}</p>}

      {visible.length === 0 && <p className="pane p-6 text-muted">No hay mensajes en este estado.</p>}
      <ul className="grid gap-4">
        {visible.map((item) => (
          <li key={item.id} className={`pane grid gap-4 p-5 sm:p-6 ${item.status === 'new' ? 'border-accent/60' : ''}`}>
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
              <div className="grid gap-1">
                <h2 className="flex items-center gap-2.5 wrap-anywhere">
                  <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${DOT[item.status]}`} />{item.name}
                </h2>
                <a href={`mailto:${item.email}`} className="wrap-anywhere text-muted">{item.email}</a>
                {item.phone && <a href={callLink(item.phone)} className="text-muted">{item.phone}</a>}
              </div>
              <time dateTime={item.created_at} title={item.date} className="text-[.9375rem] text-muted">{item.ago}</time>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[.9375rem]">
              <span className="font-medium">{item.reason}</span>
              {item.topics.map((topic) => <span key={topic} className="rounded-full border border-white/15 bg-white/5 px-3 py-1">{topic}</span>)}
            </div>
            {item.message && <p className="max-w-[75ch] wrap-anywhere whitespace-pre-line">{item.message}</p>}
            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
              <label className="field">
                <span className="sr-only">Estado del mensaje de {item.name}</span>
                <select
                  value={item.status}
                  disabled={pending}
                  onChange={(event) => {
                    const status = event.target.value as MessageStatus
                    run(() => setMessageStatus(item.id, status), `${item.name}: ${MESSAGE_STATUS[status].label.toLowerCase()}.`)
                  }}
                >
                  {STATUSES.map((status) => <option key={status} value={status}>{MESSAGE_STATUS[status].label}</option>)}
                </select>
              </label>
              <a className="button button-quiet" href={replyLink(item.email, item.reason)}>
                <Icon name="contacto" />Responder
              </a>
              {item.phone && (
                <>
                  <a className="button button-quiet" href={whatsappLink(item.phone)} target="_blank" rel="noopener">
                    <Icon name="whatsapp" />WhatsApp
                  </a>
                  <a className="button button-quiet" href={callLink(item.phone)}><Icon name="phone" />Llamar</a>
                </>
              )}
              <button
                type="button"
                className={`${dangerButton} ml-auto`}
                title="Borrar"
                onClick={() => {
                  setTarget(item)
                  setError(null)
                  setDone('')
                  dialog.current?.showModal()
                }}
              >
                <Icon name="trash" /><span className="sr-only">Borrar el mensaje de {item.name}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        role="alertdialog"
        aria-labelledby="message-title"
        aria-describedby="message-text"
        className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-[20px] border border-white/20 bg-yale-blue-100 p-6 text-ink shadow-2xl shadow-black backdrop:bg-black/70 backdrop:backdrop-blur-sm"
        onCancel={(event) => pending && event.preventDefault()}
        onClose={() => {
          setTarget(null)
          setError(null)
        }}
      >
        {target && (
          <div className="grid gap-5">
            <div className="grid gap-2">
              <h2 id="message-title" className="wrap-anywhere">¿Borrar el mensaje de {target.name}?</h2>
              <p id="message-text" className="text-muted">Se pierden también su correo y sus datos, y no se puede recuperar. Si solo quieres quitarlo de en medio, archívalo.</p>
            </div>
            {error && <p role="alert" className="notice notice-error">{error}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className="button button-quiet" autoFocus disabled={pending} onClick={() => dialog.current?.close()}>Cancelar</button>
              <button
                type="button"
                className="button border-danger/60 bg-danger/15 text-danger hover:bg-danger/25 hover:text-danger"
                disabled={pending}
                onClick={() => run(() => deleteMessage(target.id), 'Mensaje borrado.')}
              >
                <Icon name="trash" />{pending ? 'Borrando…' : 'Borrar'}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
