export const MAX_IMAGE_BYTES = 2 * 1024 * 1024

export const IMAGE_TYPES = {
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
} as const

export type ImageMime = keyof typeof IMAGE_TYPES

export const isImageMime = (type: string): type is ImageMime => Object.hasOwn(IMAGE_TYPES, type)

const UUID = '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}'
export const isUuid = (value: string) => new RegExp(`^${UUID}$`).test(value)

export function isProjectImagePath(path: string, projectId: string): boolean {
  return isUuid(projectId) && new RegExp(`^${projectId}/${UUID}\\.(webp|avif|jpg|png)$`).test(path)
}

/** Devuelve el motivo del rechazo, o null si el archivo se puede subir. */
export function rejectReason(file: { type: string; size: number }): string | null {
  if (!isImageMime(file.type)) return 'Formato no admitido. Usa WebP, AVIF, JPEG o PNG.'
  if (file.size > MAX_IMAGE_BYTES) return 'Pesa más de 2 MB. Comprímela y vuelve a intentarlo.'
  if (file.size === 0) return 'El archivo está vacío.'
  return null
}

export const VIDEO_MIME = 'video/mp4'
/** Se descarga entero antes de la primera transición: por eso el límite es bajo. */
export const MAX_VIDEO_BYTES = 2 * 1024 * 1024

export const isVideoPath = (path: string) => path.endsWith('.mp4')
export const isFolderVideoPath = (path: string, folder: string) =>
  isUuid(folder) && new RegExp(`^${folder}/${UUID}\\.mp4$`).test(path)

export function rejectVideoReason(file: { type: string; size: number }): string | null {
  if (file.type !== VIDEO_MIME) return 'Formato no admitido. Usa un video MP4.'
  if (file.size > MAX_VIDEO_BYTES) return 'Pesa más de 2 MB. Recórtalo a unos segundos, quítale el sonido y expórtalo con menos calidad.'
  if (file.size === 0) return 'El archivo está vacío.'
  return null
}
