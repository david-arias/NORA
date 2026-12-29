'use client'

import { useState, useTransition } from 'react'
import { removeSiteImage, type ActionResult } from '@/app/admin/actions'
import { layerSlot, type CharacterArt, type CharacterLayer } from '@/lib/character'
import { IMAGE_TYPES } from '@/lib/images/rules'
import type { ImageSlot } from '@/lib/site'
import { Character } from '../site/character'
import { Icon } from './icons'
import { dangerButton, iconButton } from './ui'
import { uploadSiteImage } from './upload-site-image'

const accept = Object.keys(IMAGE_TYPES).join(',')
const LAYERS: { layer: CharacterLayer; name: string; hint: string }[] = [
  { layer: 'head', name: 'Cabeza', hint: 'Imprescindible. Cara, orejas y pelo, con los huecos de los ojos recortados.' },
  { layer: 'eyes', name: 'Blanco de los ojos', hint: 'Va detrás de la cabeza. Algo más grande que los huecos.' },
  { layer: 'pupils', name: 'Pupilas', hint: 'Las dos, mirando al frente y centradas en su ojo.' },
  { layer: 'front', name: 'Relieve', hint: 'Opcional. Gafas, nariz, cejas o flequillo: lo que sobresale.' },
  { layer: 'body', name: 'Cuello y hombros', hint: 'Opcional. Casi no se mueve. El cuello sigue por debajo de la cara.' },
  { layer: 'lids', name: 'Párpados cerrados', hint: 'Opcional. Van delante de la cara y se ven un instante al parpadear.' },
]

type Images = Partial<Record<ImageSlot, { url: string; width: number; height: number }>>

/** Capas del personaje del menú, con una vista previa que se mueve igual que en el sitio. */
export function CharacterImages({ images, visible }: { images: Images; visible: boolean }) {
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const head = images['menu-head']
  const uploaded = LAYERS.filter(({ layer }) => images[layerSlot(layer)])
  const art: CharacterArt | null = head
    ? { ratio: head.width / head.height, layers: Object.fromEntries(uploaded.map(({ layer }) => [layer, images[layerSlot(layer)]!.url])) }
    : null
  const uneven = head
    ? uploaded.filter(({ layer }) => {
        const { width, height } = images[layerSlot(layer)]!
        return Math.abs(width / height / (head.width / head.height) - 1) > 0.01
      })
    : []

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
    <div className="grid gap-5">
      <div className="relative h-80 overflow-hidden rounded-2xl border border-white/10 bg-ground sm:h-96">
        <div className="absolute bottom-0 left-1/2 h-[96%] -translate-x-1/2" style={{ aspectRatio: art?.ratio ?? 1 }}>
          <Character art={art} active={visible} />
        </div>
      </div>
      <p className="text-muted">
        {art
          ? 'Mueve el cursor por la página para probarlo.'
          : uploaded.length > 0
            ? 'Falta la cabeza. Hasta que la subas, el sitio muestra el personaje provisional.'
            : 'Este es el personaje provisional. Al subir tu cabeza, lo reemplaza el tuyo.'}
      </p>
      {uneven.length > 0 && (
        <p role="alert" className="notice notice-error">
          No coinciden con la proporción de la cabeza y se verán descolocadas: {uneven.map(({ name }) => name.toLowerCase()).join(', ')}.
          Exporta todas las capas con el mismo lienzo.
        </p>
      )}
      {error && <p role="alert" className="notice notice-error">{error}</p>}
      <ul className="grid gap-3">
        {LAYERS.map(({ layer, name, hint }) => {
          const slot = layerSlot(layer)
          const image = images[slot]
          return (
            <li key={layer} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/20 p-3">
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
      <p className="text-[.9375rem] text-muted">
        WebP o PNG con fondo transparente, todas de 1600 × 1600 px y sin recortar el lienzo. Hasta 2 MB cada una.
        Se publican al subirlas.{' '}
        <a href="/plantillas/personaje-menu.zip" download>Descargar la guía y las capas de ejemplo</a>
      </p>
    </div>
  )
}
