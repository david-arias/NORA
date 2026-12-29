import { visibleBox } from './character'
import type { SiteImages } from './site'

/**
 * Personaje que saluda. Las capas comparten lienzo y solo giran enteras, nunca se deforman:
 * el brazo va detrás del cuerpo, para que la manga tape la unión, y el gesto va delante.
 * Con un WebP animado en `body` no hace falta nada más.
 */
export type TalkArt = { ratio: number; body: string; arm?: string; face?: string }

export function talkArt(images: SiteImages, imageUrl: (path: string) => string): TalkArt | null {
  const body = images['talk-body']
  if (!body) return null
  const url = (image?: { path: string }) => image && imageUrl(image.path)
  return { ratio: body.width / body.height, body: imageUrl(body.path), arm: url(images['talk-arm']), face: url(images['talk-face']) }
}

/** El brazo gira sobre su extremo inferior, el codo. En proporción del lienzo (0 a 1). */
export function armPivot(pixels: Uint8ClampedArray, width: number, height: number): [number, number] | null {
  const box = visibleBox(pixels, width, height)
  if (!box) return null
  const bottom = Math.round(box.bottom * height)
  const from = Math.floor(bottom - (box.bottom - box.top) * height * 0.1)
  let [sum, count] = [0, 0]
  for (let y = from; y < bottom; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] < 40) continue
      sum += x + 0.5
      count++
    }
  }
  return [sum / count / width, (from + bottom) / 2 / height]
}

/** Parte el correo en dos líneas y separa lo que va en azul. */
export function splitEmail(email: string) {
  const [user, host] = email.split('@')
  const dot = host.lastIndexOf('.')
  return { user, domain: host.slice(0, dot), ending: host.slice(dot) }
}
