'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { cleanOrphans, createUpload, deleteImage, registerImage } from '@/app/admin/actions'
import { IMAGE_BUCKET, supabaseEnv } from '@/lib/env'
import { IMAGE_TYPES, rejectReason } from '@/lib/images/rules'
import { moveItem } from '@/lib/move-item'
import { createPublicClient } from '@/lib/supabase/public'

export type ImageDraft = { id: string; alt_text: string; caption: string; is_cover: boolean }
type Queued = { key: string; file: File; preview: string; alt: string; error: string | null }

export function ImageManager({
  projectId,
  images,
  urls,
  altRequired,
  orphanCount,
  onChange,
}: {
  projectId: string
  images: ImageDraft[]
  urls: Record<string, string>
  altRequired: boolean
  orphanCount: number
  onChange: (images: ImageDraft[]) => void
}) {
  const [queue, setQueue] = useState<Queued[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const previews = useRef(new Set<string>())

  useEffect(() => {
    const urlsToRevoke = previews.current
    return () => urlsToRevoke.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  function addFiles(files: FileList | null) {
    const rejected: string[] = []
    const accepted = [...(files ?? [])].flatMap((file) => {
      const reason = rejectReason(file)
      if (reason) {
        rejected.push(`${file.name}: ${reason}`)
        return []
      }
      const preview = URL.createObjectURL(file)
      previews.current.add(preview)
      return [{ key: crypto.randomUUID(), file, preview, alt: '', error: null }]
    })
    setNotice(rejected.length ? rejected.join(' ') : null)
    setQueue((current) => [...current, ...accepted])
  }

  const patch = (key: string, change: Partial<Queued>) =>
    setQueue((current) => current.map((item) => (item.key === key ? { ...item, ...change } : item)))
  const drop = (key: string) => setQueue((current) => current.filter((item) => item.key !== key))

  async function uploadOne(item: Queued): Promise<string | null> {
    if (altRequired && !item.alt.trim()) return 'El proyecto está publicado: describe la imagen antes de subirla.'
    try {
      const target = await createUpload(projectId, { type: item.file.type, size: item.file.size })
      if (!target.ok) return target.error
      const { error } = await createPublicClient(supabaseEnv()!)
        .storage.from(IMAGE_BUCKET)
        .uploadToSignedUrl(target.path, target.token, item.file, {
          contentType: item.file.type,
          cacheControl: '31536000',
        })
      if (error) return 'La subida falló. Vuelve a intentarlo.'
      const result = await registerImage(projectId, target.path, item.alt)
      return result.ok ? null : result.error
    } catch {
      return 'No hay conexión. Vuelve a intentarlo.'
    }
  }

  function uploadAll() {
    startTransition(async () => {
      // De una en una, para conservar el orden en que se eligieron.
      for (const item of queue) {
        const error = await uploadOne(item)
        if (error) patch(item.key, { error })
        else drop(item.key)
      }
    })
  }

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>) {
    startTransition(async () => {
      const result = await action()
      setNotice(result.ok ? null : result.error)
    })
  }

  const update = (id: string, change: Partial<ImageDraft>) =>
    onChange(images.map((image) => (image.id === id ? { ...image, ...change } : image)))

  return (
    <section className="stack">
      <h2>Imágenes</h2>
      <p>
        Súbelas ya comprimidas: WebP, AVIF, JPEG o PNG, hasta 2 MB. La galería se adapta a la cantidad.
        Cualquiera con la dirección de una imagen puede verla, también si el proyecto es un borrador.
      </p>

      {images.length > 0 && (
        <ol className="image-list">
          {images.map((image, index) => (
            <li key={image.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel: no gasta transformaciones */}
              <img src={urls[image.id]} alt="" loading="lazy" />
              <div className="stack">
                <label className="field">
                  <span>Texto alternativo<small>Describe lo que se ve. Obligatorio para publicar.</small></span>
                  <input value={image.alt_text} maxLength={300} onChange={(e) => update(image.id, { alt_text: e.target.value })} />
                </label>
                <label className="field">
                  Pie de foto
                  <input value={image.caption} maxLength={300} onChange={(e) => update(image.id, { caption: e.target.value })} />
                </label>
                <label className="check">
                  <input
                    type="radio"
                    name="cover"
                    checked={image.is_cover}
                    onChange={() => onChange(images.map((other) => ({ ...other, is_cover: other.id === image.id })))}
                  />
                  Portada
                </label>
                <div className="row-actions">
                  <button type="button" className="link-button" disabled={index === 0} onClick={() => onChange(moveItem(images, index, -1))}>
                    Mover arriba<span className="sr-only"> la imagen {index + 1}</span>
                  </button>
                  <button type="button" className="link-button" disabled={index === images.length - 1} onClick={() => onChange(moveItem(images, index, 1))}>
                    Mover abajo<span className="sr-only"> la imagen {index + 1}</span>
                  </button>
                  <button
                    type="button"
                    className="link-button danger"
                    disabled={pending}
                    onClick={() => {
                      if (window.confirm('¿Borrar esta imagen? No se puede deshacer.')) run(() => deleteImage(projectId, image.id))
                    }}
                  >
                    Borrar<span className="sr-only"> la imagen {index + 1}</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      {queue.length > 0 && (
        <ul className="image-list queued">
          {queue.map((item) => (
            <li key={item.key}>
              {/* eslint-disable-next-line @next/next/no-img-element -- vista local antes de subir */}
              <img src={item.preview} alt="" />
              <div className="stack">
                <label className="field">
                  <span>Texto alternativo de {item.file.name}</span>
                  <input value={item.alt} maxLength={300} onChange={(e) => patch(item.key, { alt: e.target.value })} />
                </label>
                {item.error && <p role="alert" className="danger">{item.error}</p>}
                <button type="button" className="link-button" disabled={pending} onClick={() => drop(item.key)}>No subir</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {notice && <p role="alert" className="notice notice-error">{notice}</p>}

      <div className="row-actions">
        <label className="button button-quiet file-button">
          Elegir imágenes
          <input
            type="file"
            multiple
            accept={Object.keys(IMAGE_TYPES).join(',')}
            onChange={(event) => {
              addFiles(event.target.files)
              event.target.value = ''
            }}
          />
        </label>
        {queue.length > 0 && (
          <button type="button" className="button" disabled={pending} onClick={uploadAll}>
            {pending ? 'Subiendo…' : queue.length === 1 ? 'Subir 1 imagen' : `Subir ${queue.length} imágenes`}
          </button>
        )}
      </div>

      {orphanCount > 0 && !pending && (
        <p>
          Hay {orphanCount === 1 ? 'un archivo' : `${orphanCount} archivos`} de subidas sin terminar.{' '}
          <button type="button" className="link-button" onClick={() => run(() => cleanOrphans(projectId))}>
            Borrar los de hace más de una hora
          </button>
        </p>
      )}
    </section>
  )
}
