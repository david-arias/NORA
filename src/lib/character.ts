import type { ImageSlot, SiteImages } from './site'

/** Capas del personaje del menú, de atrás hacia delante. Todas comparten el mismo lienzo. */
export const CHARACTER_LAYERS = ['body', 'eyes', 'pupils', 'lids', 'head', 'front'] as const
export type CharacterLayer = (typeof CHARACTER_LAYERS)[number]
export type CharacterArt = { ratio: number; layers: Partial<Record<CharacterLayer, string>> }

export const layerSlot = (layer: CharacterLayer): ImageSlot => `menu-${layer}`

/** Reúne las capas subidas. Sin cabeza no hay personaje y se usa el provisional. */
export function characterArt(images: SiteImages, imageUrl: (path: string) => string): CharacterArt | null {
  const head = images['menu-head']
  if (!head) return null
  const layers: CharacterArt['layers'] = {}
  for (const layer of CHARACTER_LAYERS) {
    const image = images[layerSlot(layer)]
    if (image) layers[layer] = imageUrl(image.path)
  }
  return { ratio: head.width / head.height, layers }
}

export type Box = { left: number; top: number; right: number; bottom: number }

/** Caja que ocupa lo visible de una capa, en proporción del lienzo (0 a 1). */
export function visibleBox(alpha: Uint8ClampedArray, width: number, height: number): Box | null {
  let [left, top, right, bottom] = [width, height, 0, 0]
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (alpha[(y * width + x) * 4 + 3] < 40) continue
      left = Math.min(left, x)
      right = Math.max(right, x + 1)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y + 1)
    }
  }
  return right > left ? { left: left / width, top: top / height, right: right / width, bottom: bottom / height } : null
}

/**
 * Deduce de las propias imágenes dónde está la cara y cuánto pueden moverse las pupilas,
 * para que no haya que escribir medidas en el panel.
 */
export function readFace(boxes: Partial<Record<CharacterLayer, Box | null>>) {
  const head = boxes.head ?? { left: 0, top: 0, right: 1, bottom: 1 }
  const { eyes, pupils } = boxes
  const [width, height] = [head.right - head.left, head.bottom - head.top]
  // Los ojos quedan algo por encima del centro de la cara.
  const anchor = eyes ?? pupils
  const center: [number, number] = anchor
    ? [(anchor.left + anchor.right) / 2, (anchor.top + anchor.bottom) / 2 + height * 0.06]
    : [(head.left + head.right) / 2, head.top + height * (boxes.body ? 0.5 : 0.42)]
  const slack = (whole: number, part: number) => Math.min(0.06, Math.max(0.006, ((whole - part) / 2) * 0.8))
  const reach: [number, number] = eyes && pupils
    ? [slack(eyes.right - eyes.left, pupils.right - pupils.left), slack(eyes.bottom - eyes.top, pupils.bottom - pupils.top)]
    : [0.014, 0.01]
  return { center, radius: [width * 0.54, height * 0.56] as [number, number], reach }
}
