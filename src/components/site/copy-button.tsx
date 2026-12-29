'use client'

import { useEffect, useRef, useState } from 'react'
import { button } from './ui'

export function CopyButton({ text, label }: { text: string; label: string }) {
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
    <button type="button" onClick={copy} className={`${button} min-h-14 px-7`}>
      <span aria-live="polite">{state === 'idle' ? label : state === 'done' ? 'Copiado' : 'No se pudo copiar'}</span>
    </button>
  )
}
