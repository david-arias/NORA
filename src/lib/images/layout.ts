export function coverOf<T extends { is_cover: boolean }>(images: T[]): T | undefined {
  return images.find((image) => image.is_cover) ?? images[0]
}

const ROW = 2.7

/**
 * Reparte las imágenes en filas que llenan el ancho sin recortarlas, según su proporción
 * (ancho / alto). Conserva el orden y evita que una imagen vertical quede sola al final.
 */
export function mosaicRows<T extends { width: number; height: number }>(images: T[]): T[][] {
  const ratio = ({ width, height }: T) => width / height
  const sum = (row: T[]) => row.reduce((total, image) => total + ratio(image), 0)
  const rows: T[][] = []
  for (const image of images) {
    const row = rows.at(-1)
    // La primera apaisada abre la galería a todo el ancho.
    const opening = rows.length === 1 && row!.length === 1 && ratio(row![0]) >= 1.3
    if (row && !opening && sum(row) < ROW * 0.72 && sum(row) + ratio(image) <= ROW * 1.35) row.push(image)
    else rows.push([image])
  }
  const last = rows.at(-1)
  const previous = rows.at(-2)
  if (last && previous && last.length === 1 && ratio(last[0]) < 1.1 && previous.length > 1) {
    if (previous.length > 2) last.unshift(previous.pop()!)
    else previous.push(...rows.pop()!)
  }
  return rows
}
