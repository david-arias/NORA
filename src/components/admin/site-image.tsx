'use client'

import { useState, useTransition } from 'react'
import { createUpload, removeSiteImage, setSiteImage, type ActionResult } from '@/app/admin/actions'
import { IMAGE_BUCKET, SITE_FOLDER, supabaseEnv } from '@/lib/env'
import { IMAGE_TYPES, rejectReason } from '@/lib/images/rules'
import type { ImageSlot } from '@/lib/site'
import { createPublicClient } from '@/lib/supabase/public'

/** Sube, cambia o quita una de las imágenes fijas del sitio. */
export function SiteImage({
  slot,
  name,
  hint,
  required = false,
  url,
  alt,
  className,
  onAltChange,
}: {
  slot: ImageSlot
  name: string
  hint: string
  required?: boolean
  url: string | null
  alt: string
  className: string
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
    <div className="stack w-full">
      {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel: no gasta transformaciones */}
      {url && <img src={url} alt="" className={`bg-surface ${className}`} />}
      <label className="field">
        <span>Texto alternativo de {name}<small>{required ? 'Describe lo que se ve. Hace falta para subirla.' : 'Describe lo que se ve. Vacío si es solo decoración.'}</small></span>
        <input value={alt} maxLength={300} onChange={(event) => onAltChange(event.target.value)} />
      </label>
      {error && <p role="alert" className="notice notice-error">{error}</p>}
      <div className="row-actions">
        <label className="button button-quiet file-button">
          {pending ? 'Un momento…' : url ? 'Cambiar imagen' : 'Subir imagen'}<span className="sr-only">: {name}</span>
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
            className="link-button danger"
            disabled={pending}
            onClick={() => {
              if (window.confirm(`¿Quitar ${name} del sitio? El archivo se borra.`)) run(() => removeSiteImage(slot))
            }}
          >
            Quitar imagen<span className="sr-only">: {name}</span>
          </button>
        )}
      </div>
      <p className="text-muted">{hint} Hasta 2 MB. Se publica al subirla.</p>
    </div>
  )
}
