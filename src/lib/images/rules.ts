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
