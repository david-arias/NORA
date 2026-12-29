import { coverOf } from './images/layout'
import { PLATES, samplePlates, type Plate } from './plates'
import type { Project } from './types'

/** Una imagen de la ficha: un archivo subido o, en los ejemplos, una lámina dibujada. */
export type Shot = {
  id: string
  src: string | null
  plate: Plate | null
  alt: string
  caption: string | null
  width: number
  height: number
}

/** Imágenes de la ficha con la portada en primer lugar. */
export function projectShots(project: Project, imageUrl: (path: string) => string): Shot[] {
  if (project.images.length === 0) {
    if (!project.is_sample) return []
    return samplePlates(project).map((plate, index) => ({
      id: `lamina-${index}`,
      src: null,
      plate,
      alt: 'Lámina de ejemplo, sin contenido real',
      caption: null,
      ...PLATES[plate.name],
    }))
  }
  const cover = coverOf(project.images)!
  return [cover, ...project.images.filter((image) => image !== cover)].map((image) => ({
    id: image.id,
    src: imageUrl(image.storage_path),
    plate: null,
    alt: image.alt_text ?? '',
    caption: image.caption,
    width: image.width,
    height: image.height,
  }))
}
