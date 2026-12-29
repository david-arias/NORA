'use client'

import { useState, useTransition } from 'react'
import { removeSiteImage, type ActionResult } from '@/app/admin/actions'
import { IMAGE_TYPES } from '@/lib/images/rules'
import { STATEMENT_SLOTS, type ImageSlot } from '@/lib/site'
import { Icon } from './icons'
import { dangerButton, iconButton } from './ui'
import { uploadSiteImage } from './upload-site-image'

const accept = Object.keys(IMAGE_TYPES).join(',')

/** Iconos que aparecen alrededor de la frase. Se pueden subir varios a la vez. */
export function StatementIcons({ images }: { images: Partial<Record<ImageSlot, { url: string }>> }) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const used = STATEMENT_SLOTS.filter((slot) => images[slot])
  const free = STATEMENT_SLOTS.filter((slot) => !images[slot])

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

  async function add(files: File[]): Promise<ActionResult> {
    const errors: string[] = []
    const slots = [...free]
    for (const file of files) {
      if (slots.length === 0) {
        errors.push(`Solo caben ${STATEMENT_SLOTS.length} iconos: el resto no se subió.`)
        break
      }
      const result = await uploadSiteImage(slots[0], file, '')
      if (result.ok) slots.shift()
      else errors.push(`${file.name}: ${result.error}`)
    }
    return errors.length > 0 ? { ok: false, error: errors.join(' ') } : { ok: true }
  }

  return (
    <div className="grid gap-4">
      {used.length === 0 ? (
        <p className="text-muted">Aún no hay iconos tuyos: el sitio muestra seis dibujos provisionales.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-3">
          {used.map((slot) => {
            // El mismo número que muestra Media.
            const number = STATEMENT_SLOTS.indexOf(slot) + 1
            return (
            <li key={slot} className="grid gap-2 rounded-2xl border border-white/10 bg-black/30 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel: no gasta transformaciones */}
              <img src={images[slot]!.url} alt={`Icono ${number}`} className="aspect-square w-full object-contain p-1" />
              <div className="flex justify-between gap-2">
                <label className={`${iconButton} file-button`} title="Cambiar icono">
                  <Icon name="upload" />
                  <span className="sr-only">Cambiar icono {number}</span>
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
                <button
                  type="button"
                  className={dangerButton}
                  title="Quitar icono"
                  disabled={pending}
                  onClick={() => {
                    if (window.confirm(`¿Quitar el icono ${number} del sitio? El archivo se borra.`)) run(() => removeSiteImage(slot))
                  }}
                >
                  <Icon name="trash" />
                  <span className="sr-only">Quitar icono {number}</span>
                </button>
              </div>
            </li>
            )
          })}
        </ul>
      )}
      {error && <p role="alert" className="notice notice-error">{error}</p>}
      {free.length > 0 && (
        <label className="button button-quiet file-button w-fit">
          <Icon name="plus" />
          {pending ? 'Un momento…' : 'Añadir iconos'}
          <input
            type="file"
            multiple
            disabled={pending}
            accept={accept}
            onChange={(event) => {
              const files = Array.from(event.target.files ?? [])
              event.target.value = ''
              if (files.length > 0) run(() => add(files))
            }}
          />
        </label>
      )}
      <p className="text-[.9375rem] text-muted">
        Hasta ocho. Salen en este orden y se repiten si la frase es larga. PNG o WebP con fondo transparente,
        cuadrados, de unos 600 × 600 px y hasta 2 MB. Se publican al subirlos.
      </p>
    </div>
  )
}
