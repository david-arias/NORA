export type GalleryLayout = 'none' | 'single' | 'pair' | 'lead' | 'grid'

/** La disposición depende solo de la cantidad de imágenes; no se guarda en la base de datos. */
export function galleryLayout(count: number): GalleryLayout {
  if (count <= 0) return 'none'
  if (count === 1) return 'single'
  if (count === 2) return 'pair'
  return count <= 4 ? 'lead' : 'grid'
}

export function coverOf<T extends { is_cover: boolean }>(images: T[]): T | undefined {
  return images.find((image) => image.is_cover) ?? images[0]
}
