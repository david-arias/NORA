/** La D del icono en un lienzo de 100 × 100: la pieza con la que se construye el resto. */
export const D_PATH = 'M0 0H50A50 50 0 0 1 50 100H0Z'

const FILLS = [
  'fill-ocean-blue-500', 'fill-yale-blue-500', 'fill-white', 'fill-ocean-blue-600',
  'fill-iron-grey-500', 'fill-ocean-blue-400', 'fill-ocean-blue-800',
]

export type Piece = { x: number; y: number; turn: number; fill: string }

/** Composición de letras D. El mismo texto da siempre la misma, en el servidor y en el navegador. */
export function mosaic(seed: string, columns: number, rows: number): Piece[] {
  let state = [...seed].reduce((hash, char) => Math.imul(hash ^ char.codePointAt(0)!, 16777619), 2166136261)
  const next = (max: number) => {
    state = (Math.imul(state ^ (state >>> 15), 2246822519) + 0x9e3779b9) | 0
    return ((state >>> 8) & 0xffff) % max
  }
  return Array.from({ length: columns * rows }, (_, index) => ({
    x: (index % columns) * 100,
    y: Math.floor(index / columns) * 100,
    turn: next(4) * 90,
    fill: FILLS[next(FILLS.length)],
  }))
}
