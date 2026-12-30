import { describe, expect, it } from 'vitest'
import { readSection } from '../src/lib/admin-sections'
import { fileSize, timeAgo } from '../src/lib/format'
import { matchUses, storageUse } from '../src/lib/media'
import { publishChecks } from '../src/lib/publish-check'

const complete = {
  title: 'A', summary: 'a', problem: 'b', role: 'c', solution: 'd', outcome: null,
  technologies: [], tagline: null, highlights: [], permission_confirmed: true, images: [], metadata: [],
}
const missing = (change: object) =>
  publishChecks({ ...complete, ...change }).filter((item) => !item.done).map((item) => item.label)

describe('publishChecks', () => {
  it('un proyecto completo puede publicarse, también sin imágenes', () => expect(missing({})).toEqual([]))
  it('señala lo que falta', () => {
    expect(missing({ summary: '  ', permission_confirmed: false })).toEqual(['Resumen', 'Permiso para mostrarlo'])
    expect(missing({ images: [{ alt_text: '', caption: '' }] })).toEqual(['Texto alternativo en cada imagen'])
  })
  it('detecta [PENDIENTE], salvo en datos que no se publican', () => {
    expect(missing({ highlights: [{ title: 'A', text: '[PENDIENTE]' }] })).toEqual(['Sin textos [PENDIENTE]'])
    expect(missing({ outcome: '[pendiente]' })).toEqual(['Sin textos [PENDIENTE]'])
    expect(missing({ metadata: [{ label: 'x', value: '[PENDIENTE]', is_public: false }] })).toEqual([])
  })
})

describe('matchUses', () => {
  const file = (path: string) => ({ path, bytes: 1, createdAt: '' })
  const project = { id: 'p', title: 'Marca', status: 'published' as const }
  it('distingue las imágenes de proyectos, del sitio y sin usar', () => {
    const [a, b, c] = matchUses(
      [file('a'), file('b'), file('c')],
      [{ id: 'i', storage_path: 'a', is_cover: true, project }],
      [{ slot: 'about', path: 'b' }],
    )
    expect(a.use).toMatchObject({ kind: 'project', imageId: 'i', label: 'Marca, portada' })
    expect(b.use).toMatchObject({ kind: 'site', slot: 'about' })
    expect(c.use).toBeNull()
  })
  it('nombra la tarjeta a la que pertenece una imagen', () => {
    const [item] = matchUses([file('a')], [], [{ slot: 'discipline-ux-ui', path: 'a' }], new Map([['discipline-ux-ui', 'UX/UI']]))
    expect(item.use).toMatchObject({ label: 'Sitio: tarjeta «UX/UI»', href: '/admin/contenido?seccion=bento' })
  })
  it('el logo de algo que ya no existe cuenta como sin usar', () => {
    expect(matchUses([file('a')], [], [{ slot: 'tool-x', path: 'a' }], new Map())[0].use).toBeNull()
  })
  it('un hueco desconocido cuenta como en uso', () => {
    expect(matchUses([file('a')], [], [{ slot: 'nuevo' as never, path: 'a' }])[0].use).not.toBeNull()
  })
})

describe('storageUse', () => {
  it('suma lo ocupado, lo libre y lo que se puede liberar', () => {
    expect(storageUse([{ bytes: 30, use: {} }, { bytes: 20, use: null }], 200))
      .toEqual({ used: 50, free: 150, percent: 25, unusedCount: 1, unusedBytes: 20 })
  })
  it('por encima del límite no hay espacio negativo', () => {
    expect(storageUse([{ bytes: 300, use: {} }], 200)).toMatchObject({ free: 0, percent: 100 })
  })
})

describe('formato del panel', () => {
  const now = Date.parse('2026-12-29T12:00:00Z')
  it('expresa el tiempo transcurrido', () => {
    expect(timeAgo('2026-12-29T12:00:00Z', now)).toBe('ahora mismo')
    expect(timeAgo('2026-12-29T11:55:00Z', now)).toBe('hace 5 minutos')
    expect(timeAgo('2026-12-28T12:00:00Z', now)).toBe('ayer')
  })
  it('expresa el tamaño', () => {
    expect(fileSize(2048)).toBe('2 KB')
    expect(fileSize(1.5 * 1024 * 1024)).toBe('1,5 MB')
    expect(fileSize(1024 ** 3)).toBe('1 GB')
  })
  it('una sección desconocida abre la primera', () => expect(readSection('nada')).toBe('general'))
})
