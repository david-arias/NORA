import { plainName } from './tools'

// Logos de marcas incluidos en el sitio, en public/logos: silueta blanca o a color, sin fondo.
// El logo que se suba en el panel siempre tiene prioridad. Una marca sin ninguno muestra su nombre.
const TEAM_LOGOS: Record<string, { file: string; width: number; height: number }> = {
  'La Santé': { file: 'la-sante', width: 640, height: 121 },
  'Valentech Pharma': { file: 'valentech', width: 640, height: 457 },
  'Hoteles Estelar': { file: 'estelar', width: 640, height: 145 },
  'Movistar': { file: 'movistar', width: 640, height: 473 },
  'Telefónica': { file: 'telefonica', width: 640, height: 177 },
  'Avianca': { file: 'avianca', width: 571, height: 640 },
  'Nestlé': { file: 'nestle', width: 640, height: 383 },
  'Rexona': { file: 'rexona', width: 640, height: 539 },
  'SAB Miller': { file: 'sab-miller', width: 640, height: 442 },
  'Bavaria': { file: 'bavaria', width: 640, height: 606 },
  'Ford': { file: 'ford', width: 640, height: 240 },
  'Banco BHD León': { file: 'banco-bhd-leon', width: 640, height: 435 },
  'American Airlines': { file: 'american-airlines', width: 640, height: 98 },
  'Mondelez': { file: 'mondelez', width: 361, height: 136 },
  'Heineken': { file: 'heineken', width: 640, height: 115 },
  'Ilumno': { file: 'ilumno', width: 640, height: 123 },
  'Patprimo': { file: 'patprimo', width: 640, height: 74 },
  'Seven Seven': { file: 'seven-seven', width: 640, height: 49 },
  'Lentesplus': { file: 'lentesplus', width: 640, height: 118 },
  'Livo Eyewear': { file: 'livo', width: 640, height: 183 },
  'Full 80s': { file: 'full-80s', width: 640, height: 347 },
  'Facol': { file: 'facol', width: 640, height: 311 },
}

export type TeamMark = { url: string; width: number; height: number }

const INDEX = new Map(Object.entries(TEAM_LOGOS).map(([name, { file, width, height }]) =>
  [plainName(name), { url: `/logos/${file}.webp`, width, height }] as const))
export const teamLogo = (name: string): TeamMark | null => INDEX.get(plainName(name)) ?? null
