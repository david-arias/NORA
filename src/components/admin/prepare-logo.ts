import { MAX_IMAGE_BYTES } from '@/lib/images/rules'

const SIZE = 640

/** Un SVG sin medidas no se puede dibujar igual en todos los navegadores: se toman de su viewBox. */
async function withSize(file: File): Promise<Blob> {
  const root = new DOMParser().parseFromString(await file.text(), 'image/svg+xml').documentElement
  if (root.nodeName !== 'svg') throw new Error('El SVG no es válido.')
  const box = root.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number)
  const width = box?.[2] || parseFloat(root.getAttribute('width') ?? '') || 300
  const height = box?.[3] || parseFloat(root.getAttribute('height') ?? '') || 300
  const scale = SIZE / Math.max(width, height)
  root.setAttribute('width', String(width * scale))
  root.setAttribute('height', String(height * scale))
  return new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml' })
}

/**
 * Deja un logo listo para subir: lo pasa a imagen si es SVG, recorta el margen vacío y lo reduce.
 * `opaque` avisa de que no tiene fondo transparente.
 */
export async function prepareLogo(file: File): Promise<{ file: File; opaque: boolean }> {
  const svg = file.type === 'image/svg+xml'
  const url = URL.createObjectURL(svg ? await withSize(file) : file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const scale = Math.min(1, (SIZE * 2) / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    let [left, top, right, bottom] = [canvas.width, canvas.height, -1, -1]
    let clear = 0
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        if (data[(y * canvas.width + x) * 4 + 3] < 12) {
          clear++
          continue
        }
        left = Math.min(left, x)
        right = Math.max(right, x)
        top = Math.min(top, y)
        bottom = Math.max(bottom, y)
      }
    }
    if (right < 0) throw new Error('La imagen está vacía.')

    const width = right - left + 1
    const height = bottom - top + 1
    const fit = Math.min(1, SIZE / Math.max(width, height))
    const output = document.createElement('canvas')
    output.width = Math.max(1, Math.round(width * fit))
    output.height = Math.max(1, Math.round(height * fit))
    const target = output.getContext('2d')!
    target.imageSmoothingQuality = 'high'
    target.drawImage(canvas, left, top, width, height, 0, 0, output.width, output.height)
    // Safari no crea WebP y devuelve PNG: el tipo se toma del resultado.
    const blob = await new Promise<Blob | null>((resolve) => output.toBlob(resolve, 'image/webp', 0.92))
    if (!blob || blob.size > MAX_IMAGE_BYTES) throw new Error('No se pudo preparar el logo.')
    return { file: new File([blob], file.name, { type: blob.type }), opaque: clear < canvas.width * canvas.height * 0.01 }
  } finally {
    URL.revokeObjectURL(url)
  }
}
