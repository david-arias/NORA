'use client'

import { useState, useTransition } from 'react'
import { createUpload, removeSiteImage, setSiteImage, type ActionResult } from '@/app/admin/actions'
import { IMAGE_BUCKET, SITE_FOLDER, supabaseEnv } from '@/lib/env'
import { IMAGE_TYPES, rejectReason } from '@/lib/images/rules'
import type { ImageSlot } from '@/lib/site'
import { createPublicClient } from '@/lib/supabase/public'
import { Icon } from './icons'
import { dangerButton } from './ui'

/** Sube, cambia o quita una de las imágenes fijas del sitio. */
export function SiteImage({
  slot,
  name,
  hint,
  required = false,
  url,
  alt,
  onAltChange,
}: {
  slot: ImageSlot
  name: string
  hint: string
  required?: boolean
  url: string | null
  alt: string
  onAltChange: (alt: string) => void
}) {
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

  async function upload(file: File): Promise<ActionResult> {
    const reason = rejectReason(file)
    if (reason) return { ok: false, error: reason }
    if (required && !alt.trim()) return { ok: false, error: 'Describe tu foto antes de subirla.' }
    const target = await createUpload(SITE_FOLDER, { type: file.type, size: file.size })
    if (!target.ok) return target
    const { error: uploadError } = await createPublicClient(supabaseEnv()!)
      .storage.from(IMAGE_BUCKET)
      .uploadToSignedUrl(target.path, target.token, file, { contentType: file.type, cacheControl: '31536000' })
    if (uploadError) return { ok: false, error: 'La subida falló. Vuelve a intentarlo.' }
    return setSiteImage(slot, target.path, alt)
  }

  return (
    <div className="grid gap-4">
      <div className="relative grid h-64 place-items-center rounded-2xl border border-white/10 bg-black/30 p-3 text-muted">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- miniatura del panel: no gasta transformaciones
          <img src={url} alt="" className="absolute inset-3 size-[calc(100%-1.5rem)] object-contain" />
        ) : (
          <span className="grid justify-items-center gap-2">
            <Icon name="image" className="size-9" />
            Sin imagen
          </span>
        )}
      </div>
      <label className="field">
        <span>
          Texto alternativo de {name}
          <small>
            {required ? 'Describe lo que se ve. Hace falta para subirla.' : 'Describe lo que se ve. Vacío si es solo decoración.'}
          </small>
        </span>
        <input value={alt} maxLength={300} onChange={(event) => onAltChange(event.target.value)} />
      </label>
      {error && (
        <p role="alert" className="notice notice-error">
          {error}
        </p>
      )}
      <div className="row-actions">
        <label className="button button-quiet file-button">
          <Icon name="upload" />
          {pending ? 'Un momento…' : url ? 'Cambiar imagen' : 'Subir imagen'}
          <span className="sr-only">: {name}</span>
          <input
            type="file"
            disabled={pending}
            accept={Object.keys(IMAGE_TYPES).join(',')}
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) run(() => upload(file))
            }}
          />
        </label>
        {url && (
          <button
            type="button"
            className={dangerButton}
            title="Quitar imagen"
            disabled={pending}
            onClick={() => {
              if (window.confirm(`¿Quitar ${name} del sitio? El archivo se borra.`)) run(() => removeSiteImage(slot))
            }}
          >
            <Icon name="trash" />
            <span className="sr-only">Quitar {name}</span>
          </button>
        )}
      </div>
      <p className="text-[.9375rem] text-muted">{hint} Hasta 2 MB. Se publica al subirla.</p>
    </div>
  )
}
