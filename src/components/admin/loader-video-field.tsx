'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { createLoaderUpload, removeSiteImage, setLoaderVideo, type ActionResult } from '@/app/admin/actions'
import { IMAGE_BUCKET, SITE_FOLDER, supabaseEnv } from '@/lib/env'
import { rejectVideoReason, VIDEO_MIME } from '@/lib/images/rules'
import { edgeColor, inkOn, LOADER_SAMPLE, LOADER_SAMPLE_COLOR } from '@/lib/loader'
import { createPublicClient } from '@/lib/supabase/public'
import { paintKeyed } from '../site/keyed-video'
import { loaderFade } from '../site/loader-video'
import { Icon } from './icons'
import { dangerButton } from './ui'

/** Lee en el navegador el color del borde del video, para que se funda con la pantalla. */
async function readEdgeColor(file: File): Promise<string | null> {
  const url = URL.createObjectURL(file)
  const video = document.createElement('video')
  try {
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    await new Promise<void>((resolve, reject) => {
      video.onseeked = () => resolve()
      video.onerror = () => reject(new Error('Video ilegible'))
      video.onloadeddata = () => { video.currentTime = Math.min(0.1, video.duration / 2) }
      setTimeout(() => reject(new Error('Sin respuesta')), 10_000)
      video.src = url
      video.load()
    })
    const canvas = document.createElement('canvas')
    canvas.width = 32
    canvas.height = 18
    const context = canvas.getContext('2d')!
    context.drawImage(video, 0, 0, 32, 18)
    return edgeColor(context.getImageData(0, 0, 32, 18).data, 32, 18)
  } catch {
    return null
  } finally {
    video.removeAttribute('src')
    URL.revokeObjectURL(url)
  }
}

async function upload(file: File, color: string): Promise<ActionResult> {
  const target = await createLoaderUpload({ type: file.type, size: file.size })
  if (!target.ok) return target
  if (!target.path.startsWith(SITE_FOLDER)) return { ok: false, error: 'Petición no válida.' }
  const { error } = await createPublicClient(supabaseEnv()!)
    .storage.from(IMAGE_BUCKET)
    .uploadToSignedUrl(target.path, target.token, file, { contentType: file.type, cacheControl: '31536000' })
  if (error) return { ok: false, error: 'La subida falló. Vuelve a intentarlo.' }
  return setLoaderVideo(target.path, color)
}

function Preview({ url, size }: { url: string; size: number }) {
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stop = useRef<() => void>(undefined)
  useEffect(() => () => stop.current?.(), [])
  return (
    <div style={{ width: `${size}%` }} className={`relative max-h-full place-self-center ${loaderFade}`}>
      <video
        ref={video}
        src={url}
        crossOrigin="anonymous"
        aria-label="Vista previa del video"
        autoPlay
        muted
        loop
        playsInline
        onPlaying={() => {
          stop.current?.()
          if (video.current && canvas.current) stop.current = paintKeyed(video.current, canvas.current)
        }}
        className="block h-auto w-full"
      />
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full opacity-0" />
    </div>
  )
}

/** Video de la transición, con una vista previa que se compone igual que en el sitio. */
export function LoaderVideoField({
  url,
  color,
  size,
  text,
  onColorSaved,
}: {
  url: string | null
  color: string
  size: number
  text: string
  onColorSaved: (color: string) => void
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

  async function change(file: File): Promise<ActionResult> {
    const reason = rejectVideoReason(file)
    if (reason) return { ok: false, error: reason }
    const edge = await readEdgeColor(file)
    if (!edge) return { ok: false, error: 'El navegador no pudo leer el video. Expórtalo como MP4 con H.264.' }
    const result = await upload(file, edge)
    if (result.ok) onColorSaved(edge)
    return result
  }

  return (
    <div className="grid gap-4">
      <div style={{ backgroundColor: color, color: inkOn(color) }} className="grid aspect-video grid-cols-1 grid-rows-[minmax(0,1fr)_auto] overflow-hidden rounded-2xl border border-white/10">
        <Preview key={url ?? ''} url={url ?? LOADER_SAMPLE} size={size} />
        <div aria-hidden="true" className="flex items-center gap-3 px-5 pb-4 font-bold">
          {text}
          <span className="h-0.5 flex-1 bg-current opacity-30" />
        </div>
      </div>
      {error && <p role="alert" className="notice notice-error">{error}</p>}
      <div className="row-actions">
        <label className="button button-quiet file-button">
          <Icon name="upload" />
          {pending ? 'Un momento…' : 'Cambiar video'}
          <input
            type="file"
            disabled={pending}
            accept={VIDEO_MIME}
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) run(() => change(file))
            }}
          />
        </label>
        {url && (
          <button
            type="button"
            className={dangerButton}
            title="Quitar video"
            disabled={pending}
            onClick={() => {
              if (!window.confirm('¿Quitar tu video? El archivo se borra y vuelve el video incluido.')) return
              run(async () => {
                const result = await removeSiteImage('loader-video')
                if (result.ok) onColorSaved(LOADER_SAMPLE_COLOR)
                return result
              })
            }}
          >
            <Icon name="trash" />
            <span className="sr-only">Quitar video</span>
          </button>
        )}
      </div>
      <p className="text-[.9375rem] text-muted">
        {url ? '' : 'Ahora se usa el video incluido con el sitio. '}
        MP4 (H.264) horizontal, de fondo liso, hasta 2 MB. Mejor de 2 a 4 segundos y que termine como empieza, porque se repite.
        Siempre va sin sonido. Se publica al subirlo.
      </p>
    </div>
  )
}
