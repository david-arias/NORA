import type { Site } from './site'

/** Video incluido con el sitio: un ciclo de 1,75 s que se repite sin salto. El del panel va por delante. */
export const LOADER_SAMPLE = '/loader/loader.mp4'
/** Color del borde de ese video, para que se funda con la pantalla. */
export const LOADER_SAMPLE_COLOR = '#28abe8'
export const LOADER_MAX_SECONDS = 3
/** Ancho del video, en porcentaje del ancho de la pantalla. */
export const LOADER_SIZE = { min: 25, max: 100 }

export type LoaderArt = { video: string; color: string; ink: string; seconds: number; size: number }

export const isHexColor = (value: string) => /^#[0-9a-f]{6}$/i.test(value)

/** Blanco o negro, el que más contraste con el fondo. */
export function inkOn(color: string): string {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const part = parseInt(color.slice(start, start + 2), 16) / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#050505' : '#ffffff'
}

/** Datos del video de la transición, o null si está apagado. */
export function loaderArt(site: Site, imageUrl: (path: string) => string): LoaderArt | null {
  if (!site.loaderVideo) return null
  const own = site.images['loader-video']
  return {
    video: own ? imageUrl(own.path) : LOADER_SAMPLE,
    color: site.loaderColor,
    ink: inkOn(site.loaderColor),
    seconds: site.loaderSeconds,
    size: site.loaderSize,
  }
}

/** Color medio del borde de una imagen RGBA, en hexadecimal. */
export function edgeColor(pixels: Uint8ClampedArray, width: number, height: number): string {
  const sum = [0, 0, 0]
  let count = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x > 0 && y > 0 && x < width - 1 && y < height - 1) continue
      const at = (y * width + x) * 4
      for (let channel = 0; channel < 3; channel++) sum[channel] += pixels[at + channel]
      count++
    }
  }
  return `#${sum.map((total) => Math.round(total / count).toString(16).padStart(2, '0')).join('')}`
}
