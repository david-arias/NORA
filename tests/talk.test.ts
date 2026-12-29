import { describe, expect, it } from 'vitest'
import { defaultContent, parseContent } from '../src/lib/site'
import { socialIcon } from '../src/lib/social'
import { armPivot, splitEmail } from '../src/lib/talk'

describe('armPivot', () => {
  const image = (filled: (x: number, y: number) => boolean) => {
    const pixels = new Uint8ClampedArray(100 * 100 * 4)
    for (let y = 0; y < 100; y++) for (let x = 0; x < 100; x++) if (filled(x, y)) pixels[(y * 100 + x) * 4 + 3] = 255
    return pixels
  }
  it('gira sobre la punta inferior aunque la mano quede a un lado', () => {
    // Brazo inclinado: la mano arriba a la izquierda y el codo abajo, en x = 40.
    const [x, y] = armPivot(image((px, py) => py >= 20 && py < 70 && Math.abs(px - (10 + (py - 20) * 0.6)) <= 4), 100, 100)!
    expect(x).toBeCloseTo(0.39, 1)
    expect(y).toBeCloseTo(0.675, 2)
  })
  it('una capa vacía no tiene giro', () => expect(armPivot(image(() => false), 100, 100)).toBeNull())
})

it('splitEmail separa la terminación, también con subdominios', () => {
  expect(splitEmail('hola@correo.ejemplo.com')).toEqual({ user: 'hola', domain: 'correo.ejemplo', ending: '.com' })
})

it('socialIcon reconoce la red por el dominio, no por el texto', () => {
  expect(socialIcon('https://www.linkedin.com/in/alguien')).toBeTruthy()
  expect(socialIcon('https://x.com/alguien')).not.toBe(socialIcon('https://github.com/alguien'))
  expect(socialIcon('https://netflix.com/github.com')).toBeNull()
})

it('las etiquetas y los saludos se limpian y tienen límite', () => {
  const parsed = parseContent({ ...defaultContent, talkOpen: [' Uno ', ''], talkGreetings: [] })
  expect(parsed).toMatchObject({ ok: true, content: { talkOpen: ['Uno'], talkGreetings: [] } })
  expect(parseContent({ ...defaultContent, talkGreetings: ['x'.repeat(31)] }).ok).toBe(false)
})
