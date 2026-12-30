'use client'

import { useEffect, useRef, useState } from 'react'
import { button } from './ui'

const DONE = 'M5 12.5l4.5 4.5L19 7.5'
const COPY = 'M9 8h10a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM16 8V4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h3'

/** Copia un texto y lo confirma en el propio botón. `className` sustituye el aspecto del botón principal. */
export function CopyButton({ text, label, className = `${button} min-h-14 px-7` }: { text: string; label: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const show = (next: 'done' | 'failed') => {
    setState(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2200)
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      show('done')
    } catch {
      show('failed')
    }
  }
  return (
    <button type="button" onClick={copy} className={`${className} gap-2.5`}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0 fill-none stroke-current stroke-[1.8]" strokeLinecap="round" strokeLinejoin="round">
        <path key={state} d={state === 'done' ? DONE : COPY} className="animate-rise" />
      </svg>
      <span aria-live="polite">{state === 'idle' ? label : state === 'done' ? 'Copiado' : 'No se pudo copiar'}</span>
    </button>
  )
}
