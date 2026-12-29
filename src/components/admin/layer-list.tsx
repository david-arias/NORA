'use client'

import { useState, useTransition } from 'react'
import { removeSiteImage, type ActionResult } from '@/app/admin/actions'
import { IMAGE_TYPES } from '@/lib/images/rules'
import type { ImageSlot } from '@/lib/site'
import { Icon } from './icons'
import { dangerButton, iconButton } from './ui'
import { uploadSiteImage } from './upload-site-image'

const accept = Object.keys(IMAGE_TYPES).join(',')

export type LayerImages = Partial<Record<ImageSlot, { url: string; width: number; height: number }>>

/** Lista de capas de un personaje: subir, cambiar o quitar cada una. */
export function LayerList({ layers, images }: { layers: { slot: ImageSlot; name: string; hint: string }[]; images: LayerImages }) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function run(action: () => Promise<ActionResult>) {
    setError(null)
    startTransition(async () => {
      try {
        const result = await action()
        if (!result.ok) setError(result.error)
      } catch {
        setError('No hay conexión. Vuelve a intentarlo.')
      }
    })
  }

  return (
    <>
      {error && <p role="alert" className="notice notice-error">{error}</p>}
      <ul className="grid gap-3">
        {layers.map(({ slot, name, hint }) => {
          const image = images[slot]
          return (
            <li key={slot} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/20 p-3">
              <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-iron-grey-400 text-muted">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- miniatura del panel: no gasta transformaciones
                  <img src={image.url} alt="" className="size-full object-contain p-1" />
                ) : (
                  <Icon name="image" />
                )}
              </span>
              <span className="grid flex-1 gap-0.5">
                <span className="font-medium">{name}</span>
                <span className="text-[.9375rem] leading-snug text-muted">{hint}</span>
              </span>
              <label className={`${iconButton} file-button`} title={image ? 'Cambiar' : 'Subir'}>
                <Icon name="upload" />
                <span className="sr-only">{image ? 'Cambiar' : 'Subir'}: {name}</span>
                <input
                  type="file"
                  disabled={pending}
                  accept={accept}
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    event.target.value = ''
                    if (file) run(() => uploadSiteImage(slot, file, ''))
                  }}
                />
              </label>
              {image && (
                <button
                  type="button"
                  className={dangerButton}
                  title="Quitar"
                  disabled={pending}
                  onClick={() => {
                    if (window.confirm(`¿Quitar «${name}» del personaje? El archivo se borra.`)) run(() => removeSiteImage(slot))
                  }}
                >
                  <Icon name="trash" />
                  <span className="sr-only">Quitar: {name}</span>
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
