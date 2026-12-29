import Image from 'next/image'
import { PlateArt } from '@/components/site/plate'
import type { Shot } from '@/lib/shots'

/** Dibuja la imagen o la lámina. El texto alternativo vacío la deja como decorativa. */
export function ShotImage({ shot, sizes, alt = shot.alt, preload, className = '' }: {
  shot: Shot
  sizes: string
  alt?: string
  preload?: boolean
  className?: string
}) {
  if (!shot.src) {
    return shot.plate && (
      <span role={alt ? 'img' : undefined} aria-label={alt || undefined} className={`block ${className}`}>
        <PlateArt plate={shot.plate} className="size-full" />
      </span>
    )
  }
  return <Image src={shot.src} alt={alt} width={shot.width} height={shot.height} sizes={sizes} preload={preload} draggable={false} className={className} />
}
