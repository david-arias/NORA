import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { inspectImage } from '../src/lib/images/inspect'
import { coverOf, mosaicRows } from '../src/lib/images/layout'
import { isProjectImagePath, MAX_IMAGE_BYTES, rejectReason } from '../src/lib/images/rules'

const project = '10000000-0000-4000-8000-000000000001'
const file = '20000000-0000-4000-8000-000000000002'
const blank = () => sharp({ create: { width: 30, height: 20, channels: 3, background: 'red' } })

describe('galería', () => {
  const wide = { width: 1600, height: 1000 }
  const tall = { width: 900, height: 1200 }

  it('el mosaico conserva todas las imágenes y su orden', () => {
    for (let count = 0; count <= 12; count++) {
      const images = Array.from({ length: count }, (_, id) => ({ id, ...(id % 3 ? tall : wide) }))
      expect(mosaicRows(images).flat()).toEqual(images)
    }
  })

  it('abre con una apaisada a todo el ancho y no deja una vertical sola al final', () => {
    expect(mosaicRows([wide, wide, wide]).map((row) => row.length)).toEqual([1, 2])
    expect(mosaicRows([wide, tall, tall, tall, tall]).at(-1)!.length).toBeGreaterThan(1)
  })

  it('usa la portada elegida o, si no hay, la primera', () => {
    const [a, b] = [{ id: 'a', is_cover: false }, { id: 'b', is_cover: true }]
    expect(coverOf([a, b])).toBe(b)
    expect(coverOf([a])).toBe(a)
    expect(coverOf([])).toBeUndefined()
  })
})

describe('reglas de subida', () => {
  it('rechaza SVG, archivos vacíos y los de más de 2 MB', () => {
    expect(rejectReason({ type: 'image/svg+xml', size: 10 })).toMatch(/Formato/)
    expect(rejectReason({ type: 'image/webp', size: 0 })).toMatch(/vacío/)
    expect(rejectReason({ type: 'image/webp', size: MAX_IMAGE_BYTES + 1 })).toMatch(/2 MB/)
    expect(rejectReason({ type: 'image/webp', size: MAX_IMAGE_BYTES })).toBeNull()
  })

  it('solo acepta rutas del propio proyecto', () => {
    expect(isProjectImagePath(`${project}/${file}.webp`, project)).toBe(true)
    expect(isProjectImagePath(`${file}/${file}.webp`, project)).toBe(false)
    expect(isProjectImagePath(`${project}/../${file}.webp`, project)).toBe(false)
    expect(isProjectImagePath(`${project}/${file}.svg`, project)).toBe(false)
    expect(isProjectImagePath('.*/x.webp', '.*')).toBe(false)
  })
})

describe('contenido real del archivo', () => {
  it.each(['webp', 'avif', 'jpeg', 'png'] as const)('reconoce %s', async (format) => {
    const image = await inspectImage(await blank().toFormat(format).toBuffer())
    expect(image).toEqual({ mime: `image/${format}`, width: 30, height: 20 })
  })

  it('usa el tamaño visible cuando la foto está girada', async () => {
    const bytes = await blank().withMetadata({ orientation: 6 }).jpeg().toBuffer()
    expect(await inspectImage(bytes)).toMatchObject({ width: 20, height: 30 })
  })

  it('rechaza lo que no es una imagen admitida', async () => {
    expect(await inspectImage(Buffer.from('<script>alert(1)</script>'))).toBeNull()
    expect(await inspectImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'))).toBeNull()
  })
})
