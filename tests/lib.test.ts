import { expect, it } from 'vitest'
import { moveItem } from '../src/lib/move-item'
import { saveErrorMessage } from '../src/lib/project-form'
import { slugify } from '../src/lib/slug'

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
