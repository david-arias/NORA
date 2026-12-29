'use client'

import { TALK_SLOTS } from '@/lib/site'
import type { TalkArt } from '@/lib/talk'
import { TalkFigure } from '../site/talk-figure'
import { LayerList, type LayerImages } from './layer-list'

const LAYERS = [
  { slot: 'talk-body', name: 'Cuerpo', hint: 'Imprescindible. El personaje sin el antebrazo que saluda. También admite un WebP animado completo.' },
  { slot: 'talk-arm', name: 'Brazo que saluda', hint: 'Antebrazo y mano. Va detrás del cuerpo y gira desde su punta de abajo, el codo.' },
  { slot: 'talk-face', name: 'Otro gesto', hint: 'Opcional. Solo la cara con otra expresión: se ve un instante al pulsarlo.' },
] satisfies { slot: (typeof TALK_SLOTS)[number]; name: string; hint: string }[]

/** Capas del personaje que saluda, con una vista previa que se mueve igual que en el sitio. */
export function TalkImages({ images, name, greetings }: { images: LayerImages; name: string; greetings: string[] }) {
  const body = images['talk-body']
  const art: TalkArt | null = body
    ? { ratio: body.width / body.height, body: body.url, arm: images['talk-arm']?.url, face: images['talk-face']?.url }
    : null
  const uneven = body
    ? LAYERS.filter(({ slot }) => {
        const image = images[slot]
        return image && Math.abs(image.width / image.height / (body.width / body.height) - 1) > 0.01
      })
    : []

  return (
    <div className="grid gap-5">
      <div className="grid justify-items-center overflow-hidden rounded-2xl border border-white/10 bg-ground px-6 pt-8">
        <div className="w-64 max-w-[80%]"><TalkFigure name={name} greetings={greetings} art={art} menuArt={null} /></div>
      </div>
      <p className="text-muted">
        {art
          ? 'Púlsalo para probar el saludo.'
          : 'Este es un ejemplo de cómo saluda. Hasta que subas el cuerpo, el sitio muestra tu personaje del menú.'}
      </p>
      {uneven.length > 0 && (
        <p role="alert" className="notice notice-error">
          No coinciden con la proporción del cuerpo y se verán descolocadas: {uneven.map((item) => item.name.toLowerCase()).join(', ')}.
          Exporta todas las capas con el mismo lienzo.
        </p>
      )}
      <LayerList layers={LAYERS} images={images} />
      <p className="text-[.9375rem] text-muted">
        WebP o PNG con fondo transparente, todas de 1200 × 1600 px, sin recortar el lienzo y con el cuerpo apoyado
        en el borde inferior. Hasta 2 MB cada una. Se publican al subirlas.{' '}
        <a href="/plantillas/personaje-saludo.zip" download>Descargar la guía y las capas de ejemplo</a>
      </p>
    </div>
  )
}
