/** Iconos propios de píxeles con relieve. Ocupan el sitio hasta que se suben los del panel. */
const PIXELS = [
  // Cursor
  ['##........', '#o#.......', '#oo#......', '#ooo#.....', '#oooo#....', '#ooooo#...', '#oooooo#..', '#oooo####.', '#o##o#....', '##.#oo#...', '....#o#...', '....###...'],
  // Código
  ['...##....ww.##...', '..##.....ww..##..', '.##.....ww....##.', '##......ww.....##', '.##....ww.....##.', '..##...ww....##..', '...##.ww....##...'],
  // Lápiz
  ['.........##.', '........#ww#', '.......#oww#', '......#ooo#.', '.....#ooo#..', '....#ooo#...', '...#ooo#....', '..#ooo#.....', '.#wo o#.....', '.#ww##......', '.###........'],
  // Ventana
  ['############', '#w#w#wwwwww#', '############', '#oooooooooo#', '#owwwooooo##', '#owwwowwwoo#', '#owwwooooo##', '#ooooowwwoo#', '#oooooooooo#', '############'],
  // La D
  ['########..', '#oooooo##.', '#ooooooo##', '#ooo##ooo#', '#ooo###oo#', '#ooo###oo#', '#ooo##ooo#', '#ooooooo##', '#oooooo##.', '########..'],
  // Selección
  ['www......www', 'w#w######w#w', 'www......www', '.#..oooo..#.', '.#.oooooo.#.', '.#.oooooo.#.', '.#.oooooo.#.', '.#..oooo..#.', 'www......www', 'w#w######w#w', 'www......www'],
]
const LAYERS = [6, 5, 4, 3, 2, 1]

export const FIGURE_COUNT = PIXELS.length

export function StatementFigure({ index }: { index: number }) {
  const rows = PIXELS[index % PIXELS.length]
  const width = Math.max(...rows.map((row) => row.length))
  const cells = (match: (cell: string) => boolean) =>
    rows.flatMap((row, y) => [...row].map((cell, x) => (match(cell) ? `M${x} ${y}h1v1h-1z` : ''))).join('')
  const all = cells((cell) => cell !== '.' && cell !== ' ')
  return (
    <svg viewBox={`-.5 -1.5 ${width + 2.5} ${rows.length + 2.5}`} aria-hidden="true" className="size-full overflow-visible">
      {LAYERS.map((layer) => (
        <path key={layer} d={all} transform={`translate(${layer * 0.22} ${layer * -0.17})`} className={layer % 2 ? 'fill-yale-blue-300' : 'fill-yale-blue-200'} />
      ))}
      <g strokeWidth=".07" className="stroke-yale-blue-200">
        <path d={cells((cell) => cell === '#')} className="fill-ocean-blue-600" />
        <path d={cells((cell) => cell === 'o')} className="fill-ocean-blue-800" />
        <path d={cells((cell) => cell === 'w')} className="fill-white" />
      </g>
    </svg>
  )
}
