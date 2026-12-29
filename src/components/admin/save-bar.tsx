'use client'

import { useEffect } from 'react'

export type SaveMessage = { ok: boolean; text: string } | null

/** Barra fija con el estado del guardado. Avisa antes de salir con cambios sin guardar. */
export function SaveBar({
  dirty,
  pending,
  message,
  children,
}: {
  dirty: boolean
  pending: boolean
  message: SaveMessage
  children: React.ReactNode
}) {
  useEffect(() => {
    if (!dirty) return
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    // Los enlaces del panel no recargan la página, así que el aviso del navegador no salta.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a')
      if (!link || link.target || event.metaKey || event.ctrlKey || event.shiftKey) return
      if (link.origin === location.origin && link.pathname === location.pathname) return
      if (window.confirm('Hay cambios sin guardar. ¿Salir y perderlos?')) return
      event.preventDefault()
      event.stopPropagation()
    }
    window.addEventListener('beforeunload', onUnload)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', onUnload)
      document.removeEventListener('click', onClick, true)
    }
  }, [dirty])

  const text = pending ? 'Guardando…' : (message?.text ?? (dirty ? 'Hay cambios sin guardar.' : 'Todo está guardado.'))
  const dot = pending ? 'bg-white-400' : message && !message.ok ? 'bg-danger' : dirty ? 'bg-white' : 'bg-accent'
  return (
    <div className="glass sticky bottom-3 z-20 flex flex-wrap items-center gap-3 rounded-2xl p-3 pl-5 sm:bottom-5">
      <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${dot}`} />
      <p role="status" className={`max-w-none flex-[1_1_12rem] ${message && !message.ok ? 'text-danger' : ''}`}>{text}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}
