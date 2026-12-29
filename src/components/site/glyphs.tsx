import { GLYPHS, type GlyphName } from '@/lib/glyphs'

/** Forma geométrica decorativa. Toma el color del texto y el tamaño de su clase. */
export function Glyph({ name, className = '' }: { name: GlyphName; className?: string }) {
  const { d, ...shape } = GLYPHS[name]
  const line = 'line' in shape
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`overflow-visible ${'spin' in shape ? 'animate-turn' : ''} ${className}`}
    >
      <path d={d} fillRule={name === 'aro' ? 'evenodd' : undefined} fill={line ? 'none' : 'currentColor'} stroke={line ? 'currentColor' : undefined} strokeWidth={line ? 5 : undefined} />
    </svg>
  )
}
