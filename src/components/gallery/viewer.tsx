'use client'

import { createContext, use, useRef, useState } from 'react'
import type { Shot } from '@/lib/shots'
import { ShotImage } from './shot-image'

const ViewerContext = createContext<(id: string) => void>(() => {})

const control = 'grid min-h-12 min-w-12 place-items-center rounded-full border border-control bg-ground/60 px-4 text-lg transition duration-300 hover:border-action hover:bg-action'

/** Visor a pantalla completa. Lo abre cualquier imagen de la ficha. */
export function Viewer({ shots, children }: { shots: Shot[]; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const current = index === null ? undefined : shots[index]
  const step = (offset: number) => setIndex((value) => ((value ?? 0) + offset + shots.length) % shots.length)

  return (
    <ViewerContext value={(id) => {
      setIndex(shots.findIndex((shot) => shot.id === id))
      dialog.current?.showModal()
    }}>
      {children}
      <dialog
        ref={dialog}
        aria-label="Imagen ampliada"
        className="m-0 hidden h-dvh max-h-none w-screen max-w-none grid-rows-[minmax(0,1fr)_auto] border-0 bg-ground p-0 text-ink open:grid"
        onClose={() => setIndex(null)}
        onKeyDown={(event) => {
          if (shots.length < 2) return
          if (event.key === 'ArrowRight') step(1)
          if (event.key === 'ArrowLeft') step(-1)
        }}
      >
        {current && (
          <>
            <div key={current.id} className="grid animate-rise place-items-center overflow-hidden p-[clamp(12px,2.5vw,36px)] pb-0">
              <ShotImage shot={current} sizes="100vw" className="size-full max-h-full object-contain" />
            </div>
            <div className="flex flex-wrap items-center gap-3 px-(--gutter) py-4">
              <p aria-live="polite" className="flex-1 basis-48 text-muted">
                <span className="mr-3 font-medium text-ink">{(index ?? 0) + 1} de {shots.length}</span>{current.caption}
              </p>
              {shots.length > 1 && (
                <>
                  <button type="button" aria-label="Imagen anterior" className={control} onClick={() => step(-1)}>←</button>
                  <button type="button" aria-label="Imagen siguiente" className={control} onClick={() => step(1)}>→</button>
                </>
              )}
              <button type="button" className={control} onClick={() => dialog.current?.close()}>Cerrar</button>
            </div>
          </>
        )}
      </dialog>
    </ViewerContext>
  )
}

/** Botón que abre una imagen en el visor. */
export function OpenShot({ shot, position, className, style, hidden = false, children }: {
  shot: Shot
  position: number
  className: string
  style?: React.CSSProperties
  /** Copia decorativa: se puede tocar, pero no recibe el foco. */
  hidden?: boolean
  children: React.ReactNode
}) {
  const open = use(ViewerContext)
  return (
    <button type="button" tabIndex={hidden ? -1 : undefined} aria-label={`Ampliar: ${shot.alt || `imagen ${position}`}`} onClick={() => open(shot.id)} className={`cursor-zoom-in ${className}`} style={style}>
      {children}
    </button>
  )
}
