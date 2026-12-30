import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { splitGlyphs } from '../src/lib/glyphs'
import { characterArt, readFace, visibleBox } from '../src/lib/character'
import { contactMessage, mailLink, personError, readAnswers } from '../src/lib/contact'
import { contactEmail } from '../src/lib/contact-email'
import { moveItem } from '../src/lib/move-item'
import { saveErrorMessage } from '../src/lib/project-form'
import { mosaic } from '../src/lib/shapes'
import { defaultContent, parseContent, readContent } from '../src/lib/site'
import { slugify } from '../src/lib/slug'
import { splitBeats } from '../src/lib/statement'
import { teamLogo } from '../src/lib/team-logos'
import { toolLogo } from '../src/lib/tools'

it('crea direcciones válidas', () => {
  expect(slugify('  Diseño & Ilustración: Año 2026! ')).toBe('diseno-ilustracion-ano-2026')
  expect(slugify('¡¿!?')).toBe('')
  expect(slugify(`${'a'.repeat(79)} b`)).toBe('a'.repeat(79))
})

it('mueve elementos sin salirse de la lista', () => {
  expect(moveItem([1, 2, 3], 1, -1)).toEqual([2, 1, 3])
  expect(moveItem([1, 2], 0, -1)).toEqual([1, 2])
  expect(moveItem([1, 2], 1, 1)).toEqual([1, 2])
})

it('muestra los avisos de publicación y oculta los errores internos', () => {
  const rule = 'No se puede publicar: falta confirmar el permiso'
  expect(saveErrorMessage({ code: '23514', message: rule })).toBe(rule)
  expect(saveErrorMessage({ message: 'relation "x" does not exist' })).not.toContain('relation')
})

describe('contenido del sitio', () => {
  it('sin nada guardado usa los textos iniciales, sin inventar presentación ni correo', () => {
    const content = readContent({})
    expect(content).toEqual(defaultContent)
    expect([content.intro, content.email, content.links]).toEqual(['', '', []])
  })

  it('respeta lo que se deja vacío a propósito, salvo lo obligatorio', () => {
    const content = readContent({ statement: '', name: ' ', disciplines: [] })
    expect(content.statement).toBe('')
    expect(content.disciplines).toEqual([])
    expect(content.name).toBe(defaultContent.name)
  })

  it('completa las disciplinas guardadas antes de tener icono y herramientas', () => {
    const [saved, other] = readContent({
      disciplines: [{ id: 'ux-ui', title: 'Mi UX', text: 'Mío', art: 'flow' }, { id: 'x', title: 'Otra', glyph: 'nada', tools: [' Figma ', ''] }],
    }).disciplines
    expect(saved).toEqual({ ...defaultContent.disciplines[1], title: 'Mi UX', text: 'Mío' })
    expect(other).toMatchObject({ glyph: 'd', tools: ['figma'] })
  })

  it('convierte los nombres guardados en marcas y los enlaza con la biblioteca', () => {
    const content = readContent({
      teams: ['Equipo uno', 'Équipo Uno', 'Otro'],
      disciplines: [{ id: 'x', title: 'X', tools: ['NextJS', 'Herramienta 1', 'Procreate'] }],
    })
    expect(content.teams.map(({ id }) => id)).toEqual(['equipo-uno', 'otro'])
    expect(content.disciplines[0].tools).toEqual(['next-js', 'herramienta-1', 'procreate'])
    expect(content.tools.at(-1)).toEqual({ id: 'procreate', name: 'Procreate', color: false, band: false })
    expect(readContent(content)).toEqual(content)
  })

  it('quita de las tarjetas las herramientas que ya no están en la biblioteca', () => {
    const tools = [{ id: 'figma', name: 'Figma', color: true, band: true }]
    const content = readContent({ tools, disciplines: [{ id: 'x', title: 'X', tools: ['figma', 'react'] }] })
    expect(content.tools).toEqual(tools)
    expect(content.disciplines[0].tools).toEqual(['figma'])
  })

  it('ignora datos mal formados en lugar de fallar', () => {
    const content = readContent({ links: [{ label: 'x', url: 'javascript:alert(1)' }, null], disciplines: [{ id: 'a' }], intro: 3 })
    expect(content.links).toEqual([])
    expect(content.disciplines).toEqual([])
    expect(content.intro).toBe('')
    expect(readContent(null)).toEqual(defaultContent)
  })

  it('no deja guardar datos no válidos', () => {
    const save = (change: object) => parseContent({ ...defaultContent, ...change })
    expect(save({}).ok).toBe(true)
    expect(save({ email: 'a@b.co' }).ok).toBe(true)
    for (const change of [
      { headline: '' }, { email: 'sin-arroba' }, { email: 'a@b.co?bcc=x@y.zz' }, { intro: '[Pendiente: texto]' },
      { reasons: [' '] }, { links: [{ label: 'Web', url: 'http://a.co' }] }, { name: 'a'.repeat(61) },
      { wavePhrases: ['a'.repeat(41)] }, { wavePhrases: Array(9).fill('a') }, { statementAccents: Array(9).fill('a') },
      { teams: [{ id: 'a', name: '' }] }, { tools: [{ id: 'A b', name: 'x' }] }, { tools: [defaultContent.tools[0], defaultContent.tools[0]] }, { numbersLines: Array(5).fill('a') },
      { disciplines: [{ ...defaultContent.disciplines[0], tools: Array(13).fill('a') }] },
      { disciplines: [defaultContent.disciplines[0], defaultContent.disciplines[0]] },
    ]) expect(save(change).ok, JSON.stringify(change)).toBe(false)
  })
})

it('separa los iconos del texto y deja intacto lo que no es un icono', () => {
  expect(splitGlyphs('Hola :estrella:, son las 10:30:45 :nada: :aro:')).toEqual([
    { text: 'Hola ' }, { glyph: 'estrella', after: ',' }, { text: ' son las 10:30:45 :nada: ' }, { glyph: 'aro', after: '' },
  ])
  expect(splitGlyphs('')).toEqual([])
})

it('reconoce herramientas aunque se escriban distinto', () => {
  expect(toolLogo('next.js')).toBe(toolLogo('NextJS'))
  expect(toolLogo('CSS3')).toBe(toolLogo('css'))
  expect(toolLogo('constructor')).toBeNull()
})

describe('frase animada', () => {
  const read = (text: string, accents: string[] = []) =>
    splitBeats(text, accents).map(({ words, glyph }) => words.map((word) => word.text).join(' ') + (glyph ? ' +' : ''))

  it('se corta en las pausas y en las palabras destacadas, sin perder ninguna', () => {
    expect(read(defaultContent.statement, defaultContent.statementAccents)).toEqual([
      'Diseño la pieza, +', 'pienso cómo', 'se usa +', 'y la convierto +', 'en código.',
    ])
    const marked = splitBeats('¡Código! y nada más', ['código']).flatMap(({ words }) => words)
    expect(marked.map(({ accent }) => accent)).toEqual([true, false, false, false])
  })

  it('siempre cambia de color un número impar de veces, nunca al final', () => {
    for (let length = 1; length <= 60; length++) {
      const beats = splitBeats(Array(length).fill('voz').join(' '), [])
      expect(beats.reduce((sum, { words }) => sum + words.length, 0)).toBe(length)
      const changes = beats.filter(({ glyph }) => glyph).length
      expect(beats.length === 1 ? changes === 0 : changes % 2 === 1, `${length}`).toBe(true)
      expect(beats.at(-1)!.glyph).toBe(false)
    }
    expect(read('Hola')).toEqual(['Hola'])
  })
})

it('prepara el correo sin que los datos alteren el enlace', () => {
  const answers = { reason: 'Otra cosa', topics: ['UX/UI'], name: 'Ana & cc=x', mail: 'ana@example.com', phone: '', message: '' }
  const link = new URL(mailLink({ email: 'yo@example.com', mailSubject: 'Hola' }, answers))
  expect(link.pathname).toBe('yo@example.com')
  expect([...link.searchParams.keys()]).toEqual(['subject', 'body'])
  expect(link.searchParams.get('body')).toContain('Ana & cc=x')
  expect(personError({ name: '', mail: '', phone: '' })?.field).toBe('name')
  expect(personError({ name: 'Ana', mail: 'ana@', phone: '' })?.field).toBe('mail')
  expect(personError(answers)).toBeNull()
})

it('el servidor solo acepta respuestas completas y dentro de los límites', () => {
  const good = { reason: 'Otra cosa', topics: ['UX/UI'], name: ' Ana\nBcc: x ', mail: ' ana@example.com ', phone: ' +57 300 123 4567 ', message: ' Hola ' }
  expect(readAnswers(good)).toEqual({ reason: 'Otra cosa', topics: ['UX/UI'], name: 'Ana Bcc: x', mail: 'ana@example.com', phone: '+57 300 123 4567', message: 'Hola' })
  expect(contactMessage({ ...good, message: 'Hola' })).toContain('Hola')
  for (const wrong of [
    null, 'texto', {}, { ...good, name: ' ' }, { ...good, mail: 'ana' }, { ...good, topics: 'UX' }, { ...good, topics: [1] },
    { ...good, reason: '' }, { ...good, phone: '300 123 4567' }, { ...good, phone: '+57' }, { ...good, message: 'a'.repeat(2001) }, { ...good, topics: Array(13).fill('x') },
  ]) expect(readAnswers(wrong)).toBeNull()
})

it('el aviso escapa lo que escribe el visitante y solo ofrece llamar si hay teléfono', () => {
  const answers = { reason: 'Otra <b>cosa</b>', topics: ['UX'], name: '<img src=x>', mail: '"a"\'@x.com', phone: '', message: 'Uno\n<script>dos</script>' }
  const { html, text } = contactEmail(answers, 'Devius')
  expect(html).not.toMatch(/<img|<script|<b>cosa/)
  expect(html).toContain('Uno<br>&lt;script&gt;')
  expect(html).not.toContain('wa.me')
  expect(text).toContain('/admin/mensajes')
  const { html: call } = contactEmail({ ...answers, phone: '+57 (300) 123-4567' }, 'Devius')
  expect(call).toContain('https://wa.me/573001234567')
  expect(call).toContain('tel:+573001234567')
})

it('la composición de una portada es siempre la misma', () => {
  expect(mosaic('proyecto', 4, 3)).toEqual(mosaic('proyecto', 4, 3))
  expect(mosaic('proyecto', 4, 3)).not.toEqual(mosaic('otro', 4, 3))
})

describe('personaje del menú', () => {
  const image = { path: 'x/cabeza.webp', alt: '', width: 1600, height: 1600 }

  it('solo se arma con cabeza; las demás capas son opcionales', () => {
    const url = (path: string) => `/${path}`
    expect(characterArt({ 'menu-eyes': image }, url)).toBeNull()
    expect(characterArt({ 'menu-head': image, 'hero-main': image }, url)).toEqual({ ratio: 1, layers: { head: '/x/cabeza.webp' } })
  })

  it('encuentra lo visible de una capa', () => {
    const alpha = new Uint8ClampedArray(4 * 4 * 4)
    expect(visibleBox(alpha, 4, 4)).toBeNull()
    alpha[(1 * 4 + 2) * 4 + 3] = 255
    expect(visibleBox(alpha, 4, 4)).toEqual({ left: 0.5, top: 0.25, right: 0.75, bottom: 0.5 })
  })

  it('las pupilas no se salen de los ojos', () => {
    const head = { left: 0.2, top: 0.1, right: 0.8, bottom: 0.9 }
    const eyes = { left: 0.3, top: 0.4, right: 0.7, bottom: 0.56 }
    const pupils = { left: 0.34, top: 0.44, right: 0.66, bottom: 0.52 }
    const { center, reach } = readFace({ head, eyes, pupils })
    expect(center[0]).toBeCloseTo(0.5)
    expect(reach[0]).toBeLessThan(0.04)
    expect(reach[1]).toBeLessThan(0.04)
    expect(readFace({ head }).reach.every((value) => value > 0)).toBe(true)
  })
})

it('da a cada marca conocida su logo incluido y deja sin logo a las demás', () => {
  for (const name of ['La Santé', 'Telefónica', 'Nestlé', 'Banco BHD León', 'Full 80s', 'Facol']) {
    const logo = teamLogo(name)
    expect(logo, name).not.toBeNull()
    expect(existsSync(`public${logo!.url}`), name).toBe(true)
  }
  expect(teamLogo('Marca desconocida')).toBeNull()
})
