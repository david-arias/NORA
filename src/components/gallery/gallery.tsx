'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { galleryLayout } from '@/lib/images/layout'

export type GalleryImage = {
  id: string
  src: string
  alt: string
  caption: string | null
  width: number
  height: number
}

const SIZES = {
  none: '',
  single: '100vw',
  pair: '(max-width: 700px) 100vw, 50vw',
  lead: '(max-width: 700px) 100vw, 60vw',
  grid: '(max-width: 700px) 50vw, 33vw',
}

export function Gallery({ images }: { images: GalleryImage[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const layout = galleryLayout(images.length)
  if (layout === 'none') return null

  const current = index === null ? undefined : images[index]
  const step = (offset: number) =>
    setIndex((value) => ((value ?? 0) + offset + images.length) % images.length)

  return (
    <>
      <ul className={`gallery gallery-${layout}`}>
        {images.map((image, position) => (
          <li key={image.id}>
            <figure>
              <button
                type="button"
                aria-label={`Ampliar: ${image.alt || `imagen ${position + 1}`}`}
                onClick={() => {
                  setIndex(position)
                  dialog.current?.showModal()
                }}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes={SIZES[layout]}
                  preload={position === 0}
                />
              </button>
              {image.caption && <figcaption>{image.caption}</figcaption>}
            </figure>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="viewer"
        aria-label="Imagen ampliada"
        onClose={() => setIndex(null)}
        onKeyDown={(event) => {
          if (images.length < 2) return
          if (event.key === 'ArrowRight') step(1)
          if (event.key === 'ArrowLeft') step(-1)
        }}
      >
        {current && (
          <>
            <Image
              key={current.id}
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              sizes="100vw"
            />
            <div className="viewer-bar">
              <p aria-live="polite">
                {(index ?? 0) + 1} de {images.length}{current.caption && `: ${current.caption}`}
              </p>
              {images.length > 1 && (
                <>
                  <button type="button" onClick={() => step(-1)}>Anterior</button>
                  <button type="button" onClick={() => step(1)}>Siguiente</button>
                </>
              )}
              <button type="button" onClick={() => dialog.current?.close()}>Cerrar</button>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
