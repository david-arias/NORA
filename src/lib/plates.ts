import type { Project } from './types'

// Láminas dibujadas que ocupan el lugar de las imágenes en los proyectos de ejemplo.
// Desaparecen en cuanto el proyecto tiene una imagen propia.

export const PLATES = {
  web: { width: 1600, height: 1000 },
  phones: { width: 1600, height: 1000 },
  board: { width: 1600, height: 1000 },
  poster: { width: 900, height: 1200 },
  screen: { width: 900, height: 1200 },
  brand: { width: 1200, height: 1200 },
} as const
export type PlateName = keyof typeof PLATES
export type Plate = { name: PlateName; theme: number }

const SETS: Record<string, PlateName[]> = {
  'diseno-grafico': ['board', 'poster', 'brand', 'poster', 'web', 'screen'],
  'ux-ui': ['phones', 'web', 'screen', 'screen', 'board', 'phones'],
  frontend: ['web', 'phones', 'brand', 'screen', 'board', 'web'],
}

export const THEMES = 4
const hash = (text: string) => [...text].reduce((total, char) => (total * 31 + char.codePointAt(0)!) >>> 0, 7)

/** La portada es la primera; las demás forman la galería. Cambian de color para no repetirse. */
export function samplePlates({ slug, discipline }: Pick<Project, 'slug' | 'discipline'>): Plate[] {
  const start = hash(slug)
  const set = SETS[discipline ?? ''] ?? SETS.frontend
  // La mitad abre con otra lámina, para que dos proyectos seguidos no se vean iguales.
  const swap = set.findIndex((name) => name !== set[0] && name !== 'poster' && name !== 'screen')
  const order = (start >> 3) % 2 ? [set[swap], ...set.filter((_, index) => index !== swap)] : set
  return order.map((name, index) => ({ name, theme: (start + index) % THEMES }))
}
