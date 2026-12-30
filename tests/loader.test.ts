import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { inspectVideo } from '../src/lib/images/inspect-video'
import { isFolderVideoPath, rejectVideoReason } from '../src/lib/images/rules'
import { edgeColor, inkOn, LOADER_SAMPLE, loaderArt } from '../src/lib/loader'
import { defaultContent, readContent } from '../src/lib/site'

const sample = readFileSync('public/loader/loader.mp4')

describe('inspectVideo', () => {
  it('lee las medidas de un MP4 con H.264', () => expect(inspectVideo(sample)).toEqual({ width: 1280, height: 720 }))
  it('rechaza lo que no lo es, también si está cortado', () => {
    expect(inspectVideo(Buffer.from('no es un video'))).toBeNull()
    expect(inspectVideo(Buffer.alloc(0))).toBeNull()
    for (const size of [10, 40, 200, 500]) expect(inspectVideo(sample.subarray(0, size))).toBeNull()
  })
  it('rechaza otro códec', () => {
    const other = Buffer.from(sample)
    other.write('hvc1', other.indexOf('avc1', other.indexOf('stsd')), 'latin1')
    expect(inspectVideo(other)).toBeNull()
  })
})

describe('video de la transición', () => {
  const site = (raw: object, images = {}) => ({ ...readContent(raw), images })
  it('usa el incluido, el del panel o ninguno', () => {
    expect(loaderArt(site({}), String)?.video).toBe(LOADER_SAMPLE)
    expect(loaderArt(site({}, { 'loader-video': { path: 'a.mp4' } }), (path) => `/x/${path}`)?.video).toBe('/x/a.mp4')
    expect(loaderArt(site({ loaderVideo: false }), String)).toBeNull()
  })
  it('corrige valores imposibles', () => {
    expect(readContent({ loaderSeconds: 99 }).loaderSeconds).toBe(3)
    expect(readContent({ loaderSize: 5 }).loaderSize).toBe(25)
    expect(readContent({ loaderSize: null }).loaderSize).toBe(defaultContent.loaderSize)
    expect(readContent({ loaderSeconds: 'x', loaderColor: 'red' })).toMatchObject({ loaderSeconds: defaultContent.loaderSeconds, loaderColor: defaultContent.loaderColor })
  })
  it('elige el texto legible y el color del borde', () => {
    expect(inkOn('#28abe8')).toBe('#050505')
    expect(inkOn('#001018')).toBe('#ffffff')
    const pixels = new Uint8ClampedArray(3 * 3 * 4).fill(40)
    pixels.fill(255, 16, 20)
    expect(edgeColor(pixels, 3, 3)).toBe('#282828')
  })
  it('solo admite MP4 de hasta 2 MB en la carpeta del sitio', () => {
    const id = '00000000-0000-4000-8000-000000000000'
    expect(rejectVideoReason({ type: 'video/mp4', size: 1000 })).toBeNull()
    expect(rejectVideoReason({ type: 'video/quicktime', size: 1000 })).toMatch('MP4')
    expect(rejectVideoReason({ type: 'video/mp4', size: 3_000_000 })).toMatch('2 MB')
    expect(isFolderVideoPath(`${id}/${id}.mp4`, id)).toBe(true)
    expect(isFolderVideoPath(`${id}/../${id}.mp4`, id)).toBe(false)
  })
})
