import 'server-only'
import sharp from 'sharp'
import type { ImageMime } from './rules'

const FORMATS: Record<string, ImageMime> = {
  webp: 'image/webp',
  jpeg: 'image/jpeg',
  png: 'image/png',
  heif: 'image/avif',
}

/** Lee el contenido real del archivo. No se fía de la extensión ni del tipo declarado. */
export async function inspectImage(
  bytes: Buffer,
): Promise<{ mime: ImageMime; width: number; height: number } | null> {
  try {
    const meta = await sharp(bytes, { limitInputPixels: 50_000_000 }).metadata()
    const mime = FORMATS[meta.format]
    if (!mime || (meta.format === 'heif' && meta.compression !== 'av1')) return null
    const { width, height } = meta.autoOrient
    return { mime, width, height }
  } catch {
    return null
  }
}
