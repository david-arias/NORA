import { D_PATH } from './shapes'

// Formas geométricas del sitio, en un lienzo de 100 × 100. Se escriben en los textos como :estrella:

const round = (value: number) => Math.round(value * 10) / 10
const at = (radius: number, degrees: number) => {
  const angle = ((degrees - 90) * Math.PI) / 180
  return `${round(50 + radius * Math.cos(angle))} ${round(50 + radius * Math.sin(angle))}`
}
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const repeat = (count: number, draw: (degrees: number) => string) =>
  Array.from({ length: count }, (_, index) => draw((index * 360) / count)).join('')
/** Polígono con puntas: alterna el radio exterior y el interior. */
const spikes = (count: number, inner: number) =>
  `M${Array.from({ length: count * 2 }, (_, index) => at(index % 2 ? inner : 50, (index * 180) / count)).join('L')}Z`

type Shape = { label: string; d: string; line?: true; spin?: true }

export const GLYPHS = {
  estrella: { label: 'Estrella', d: 'M50 0Q55 45 100 50Q55 55 50 100Q45 55 0 50Q45 45 50 0Z', spin: true },
  trebol: { label: 'Trébol', d: [28, 72].flatMap((x) => [28, 72].map((y) => circle(x, y, 28))).join('') + 'M28 28V72H72V28Z' },
  puntos: { label: 'Puntos', d: [16, 50, 84].flatMap((x) => [16, 50, 84].map((y) => circle(x, y, 16))).join('') },
  medias: { label: 'Medias lunas', d: [0, 33, 66].map((x) => `M${x} 16A34 34 0 0 1 ${x} 84Z`).join('') },
  estallido: { label: 'Estallido', d: spikes(12, 33), spin: true },
  molino: { label: 'Molino', d: repeat(4, (turn) => `M50 50L${at(50, turn - 12)}L${at(44, turn + 38)}Z`), spin: true },
  asterisco: { label: 'Asterisco', d: repeat(5, (turn) => `M50 50L${at(20, turn - 36)}L${at(50, turn - 17)}L${at(50, turn + 17)}L${at(20, turn + 36)}Z`), spin: true },
  aro: { label: 'Aro', d: `${circle(50, 50, 50)}M24 24V76H76V24Z`, spin: true },
  flor: { label: 'Flor', d: repeat(8, (turn) => `M50 50L${at(38, turn - 22.5)}A15 15 0 0 1 ${at(38, turn + 22.5)}Z`), spin: true },
  rayos: { label: 'Rayos', d: repeat(12, (turn) => `M${at(20, turn - 6)}L${at(50, turn - 4)}L${at(50, turn + 4)}L${at(20, turn + 6)}Z`), spin: true },
  d: { label: 'La D', d: D_PATH },
  atomo: { label: 'Átomo', d: `${[0, 60, 120].map((turn) => `M${at(46, turn)}A46 18 ${turn - 90} 0 1 ${at(46, turn + 180)}A46 18 ${turn - 90} 0 1 ${at(46, turn)}Z`).join('')}${circle(50, 50, 4)}`, line: true, spin: true },
  globo: { label: 'Globo', d: `${circle(50, 50, 46)}M50 4A24 46 0 0 0 50 96A24 46 0 0 0 50 4ZM50 4V96M4 50H96M11 27H89M11 73H89`, line: true },
  ondas: { label: 'Ondas', d: [46, 35, 24, 13].map((r) => circle(50, 96 - r, r)).join(''), line: true },
} as const satisfies Record<string, Shape>

export type GlyphName = keyof typeof GLYPHS
export const GLYPH_NAMES = Object.keys(GLYPHS) as GlyphName[]

export type RichPart = { text: string } | { glyph: GlyphName; after: string }

/** Separa los iconos escritos como :nombre: del texto. La puntuación que sigue a un icono va pegada a él. */
export function splitGlyphs(text: string): RichPart[] {
  const parts: RichPart[] = []
  let end = 0
  for (const match of text.matchAll(/:([a-z]+):([.,;:!?…)»]*)/g)) {
    if (!Object.hasOwn(GLYPHS, match[1])) continue
    if (match.index > end) parts.push({ text: text.slice(end, match.index) })
    parts.push({ glyph: match[1] as GlyphName, after: match[2] })
    end = match.index + match[0].length
  }
  if (end < text.length) parts.push({ text: text.slice(end) })
  return parts
}
