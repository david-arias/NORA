import { D_PATH } from '@/lib/shapes'

type Shape = [x: number, y: number, size: number, turn: number, fill: string]

/** Persona cayendo hecha con la D. Ocupa el sitio hasta que se sube la imagen principal. */
const PERSON: Shape[] = [
  // Brazos
  [96, 196, 150, 45, 'fill-ocean-blue-500'], [190, 300, 170, 45, 'fill-ocean-blue-400'],
  [800, 150, 150, 135, 'fill-ocean-blue-800'], [690, 270, 170, 135, 'fill-ocean-blue-600'],
  // Cabeza
  [430, 40, 260, 270, 'fill-white'], [430, 170, 260, 90, 'fill-ocean-blue-800'],
  // Cuerpo
  [330, 430, 220, 180, 'fill-ocean-blue-500'], [550, 430, 220, 0, 'fill-ocean-blue-400'],
  [330, 650, 220, 90, 'fill-yale-blue-500'], [550, 650, 220, 90, 'fill-ocean-blue-500'],
  // Piernas
  [230, 850, 180, 135, 'fill-ocean-blue-600'], [110, 980, 170, 135, 'fill-white'],
  [610, 880, 190, 90, 'fill-yale-blue-600'], [640, 1060, 180, 0, 'fill-white'],
]

/** Cursor con una estela de D. Ocupa el sitio hasta que se sube la imagen secundaria. */
const TRAIL: Shape[] = [
  [560, 60, 200, 0, 'fill-ocean-blue-400'], [760, 160, 140, 0, 'fill-yale-blue-500'],
  [560, 380, 180, 0, 'fill-ocean-blue-800'],
]

const draw = (shapes: Shape[]) =>
  shapes.map(([x, y, size, turn, fill], index) => (
    <path key={index} d={D_PATH} className={fill} transform={`translate(${x} ${y}) scale(${size / 100}) rotate(${turn} 50 50)`} />
  ))

export const PersonFigure = () => (
  <svg viewBox="0 0 1040 1272" preserveAspectRatio="xMaxYMin meet" aria-hidden="true" className="absolute inset-0 size-full">{draw(PERSON)}</svg>
)

export const CursorFigure = () => (
  <svg viewBox="0 0 1000 700" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
    {draw(TRAIL)}
    <path d="M90 90 620 300 390 380 300 610Z" strokeWidth="44" strokeLinejoin="round" className="fill-yale-blue-600 stroke-ground" />
  </svg>
)
