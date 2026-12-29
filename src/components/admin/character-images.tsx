'use client'

import { layerSlot, type CharacterArt, type CharacterLayer } from '@/lib/character'
import { Character } from '../site/character'
import { LayerList, type LayerImages } from './layer-list'

const LAYERS: { layer: CharacterLayer; name: string; hint: string }[] = [
  { layer: 'head', name: 'Cabeza', hint: 'Imprescindible. Cara, orejas y pelo, con los huecos de los ojos recortados.' },
  { layer: 'eyes', name: 'Blanco de los ojos', hint: 'Va detrás de la cabeza. Algo más grande que los huecos.' },
  { layer: 'pupils', name: 'Pupilas', hint: 'Las dos, mirando al frente y centradas en su ojo.' },
  { layer: 'front', name: 'Relieve', hint: 'Opcional. Gafas, nariz, cejas o flequillo: lo que sobresale.' },
  { layer: 'body', name: 'Cuello y hombros', hint: 'Opcional. Casi no se mueve. El cuello sigue por debajo de la cara.' },
  { layer: 'lids', name: 'Párpados cerrados', hint: 'Opcional. Van delante de la cara y se ven un instante al parpadear.' },
]

/** Capas del personaje del menú, con una vista previa que se mueve igual que en el sitio. */
export function CharacterImages({ images, visible }: { images: LayerImages; visible: boolean }) {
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
      <LayerList layers={LAYERS.map(({ layer, ...rest }) => ({ slot: layerSlot(layer), ...rest }))} images={images} />
      <p className="text-[.9375rem] text-muted">
        WebP o PNG con fondo transparente, todas de 1600 × 1600 px y sin recortar el lienzo. Hasta 2 MB cada una.
        Se publican al subirlas.{' '}
        <a href="/plantillas/personaje-menu.zip" download>Descargar la guía y las capas de ejemplo</a>
      </p>
    </div>
  )
}
