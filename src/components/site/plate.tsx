import { GLYPHS, type GlyphName } from '@/lib/glyphs'
import { PLATES, type Plate } from '@/lib/plates'

type Theme = { ground: string; shape: string; paper: string; ink: string; soft: string; accent: string }

const THEMES: Theme[] = [
  { ground: 'fill-ocean-blue-400', shape: 'fill-ocean-blue-500', paper: 'fill-white', ink: 'fill-carbon-black-500', soft: 'fill-iron-grey-900', accent: 'fill-ocean-blue-500' },
  { ground: 'fill-yale-blue-200', shape: 'fill-yale-blue-400', paper: 'fill-carbon-black-300', ink: 'fill-white', soft: 'fill-yale-blue-500', accent: 'fill-ocean-blue-600' },
  { ground: 'fill-iron-grey-900', shape: 'fill-white', paper: 'fill-yale-blue-500', ink: 'fill-white', soft: 'fill-ocean-blue-400', accent: 'fill-ocean-blue-800' },
  { ground: 'fill-iron-grey-300', shape: 'fill-iron-grey-400', paper: 'fill-ocean-blue-800', ink: 'fill-yale-blue-200', soft: 'fill-ocean-blue-900', accent: 'fill-yale-blue-500' },
]
const MARKS: GlyphName[] = ['molino', 'trebol', 'flor', 'estallido', 'medias', 'puntos', 'd', 'asterisco']

const Mark = ({ name, x, y, size, className, turn = 0 }: { name: GlyphName; x: number; y: number; size: number; className: string; turn?: number }) => (
  <path d={GLYPHS[name].d} className={className} transform={`translate(${x} ${y}) scale(${size / 100}) rotate(${turn} 50 50)`} />
)
const Bar = ({ x, y, w, h = 14, className }: { x: number; y: number; w: number; h?: number; className: string }) => (
  <rect x={x} y={y} width={w} height={h} rx={h / 2} className={className} />
)

/** Pantalla de móvil dibujada en 260 × 540. */
function Phone({ x, y, scale = 1, theme: t, mark, variant }: { x: number; y: number; scale?: number; theme: Theme; mark: GlyphName; variant: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-12" y="-12" width="284" height="564" rx="48" className="fill-carbon-black-100" />
      <rect width="260" height="540" rx="38" className={t.paper} />
      <rect x="90" y="14" width="80" height="20" rx="10" className="fill-carbon-black-100" />
      {variant % 3 === 0 && (
        <>
          <rect x="20" y="56" width="220" height="230" rx="24" className={t.accent} />
          <Mark name={mark} x={65} y={106} size={130} className={t.paper} />
          <Bar x={20} y={312} w={180} h={24} className={t.ink} />
          <Bar x={20} y={348} w={120} h={24} className={t.ink} />
          <Bar x={20} y={394} w={210} className={t.soft} />
          <Bar x={20} y={418} w={160} className={t.soft} />
          <rect x="20" y="462" width="220" height="50" rx="25" className={t.ink} />
        </>
      )}
      {variant % 3 === 1 && (
        <>
          <Bar x={20} y={62} w={130} h={26} className={t.ink} />
          {[0, 1, 2, 3].map((row) => (
            <g key={row} transform={`translate(20 ${112 + row * 100})`}>
              <rect width="220" height="86" rx="20" className={row === 1 ? t.accent : t.soft} />
              <Mark name={MARKS[(row + 2) % MARKS.length]} x={18} y={18} size={50} className={t.ink} />
              <Bar x={86} y={26} w={104} h={14} className={t.ink} />
              <Bar x={86} y={50} w={70} h={10} className={t.ink} />
            </g>
          ))}
        </>
      )}
      {variant % 3 === 2 && (
        <>
          <Mark name={mark} x={30} y={70} size={200} className={t.accent} />
          <Bar x={40} y={306} w={180} h={26} className={t.ink} />
          <Bar x={65} y={344} w={130} className={t.soft} />
          {[0, 1, 2].map((dot) => <circle key={dot} cx={110 + dot * 20} cy={392} r={dot ? 5 : 7} className={dot ? t.soft : t.ink} />)}
          <rect x="20" y="426" width="220" height="46" rx="23" className={t.ink} />
          <Bar x={95} y={490} w={70} h={10} className={t.soft} />
        </>
      )}
    </g>
  )
}

/** Ventana de navegador dibujada en 1040 × 700. */
function Browser({ x, y, theme: t, mark }: { x: number; y: number; theme: Theme; mark: GlyphName }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="1040" height="700" rx="26" className={t.paper} />
      {[0, 1, 2].map((dot) => <circle key={dot} cx={34 + dot * 26} cy="34" r="8" className={t.soft} />)}
      <Mark name={mark} x={48} y={82} size={38} className={t.accent} />
      <Bar x={100} y={92} w={110} h={18} className={t.ink} />
      {[0, 1, 2].map((item) => <Bar key={item} x={600 + item * 100} y={95} w={70} h={12} className={t.soft} />)}
      <rect x="900" y="78" width="96" height="44" rx="22" className={t.ink} />
      <Bar x={48} y={196} w={430} h={52} className={t.ink} />
      <Bar x={48} y={266} w={340} h={52} className={t.ink} />
      <Bar x={48} y={336} w={240} h={52} className={t.accent} />
      <Bar x={48} y={426} w={380} className={t.soft} />
      <Bar x={48} y={452} w={300} className={t.soft} />
      <rect x="48" y="500" width="170" height="54" rx="27" className={t.accent} />
      <rect x="560" y="166" width="432" height="400" rx="26" className={t.soft} />
      <Mark name={mark} x={636} y={226} size={280} className={t.accent} />
      {[0, 1, 2].map((item) => <rect key={item} x={48 + item * 322} y="606" width="300" height="94" rx="20" className={t.soft} />)}
    </g>
  )
}

/** Lámina de ejemplo. Es un dibujo genérico: no representa ningún trabajo real. */
export function PlateArt({ plate, className = '' }: { plate: Plate; className?: string }) {
  const t = THEMES[plate.theme % THEMES.length]
  const other = THEMES[(plate.theme + 1) % THEMES.length]
  const { width, height } = PLATES[plate.name]
  const mark = MARKS[(plate.theme * 3 + Object.keys(PLATES).indexOf(plate.name)) % MARKS.length]
  const next = MARKS[(MARKS.indexOf(mark) + 3) % MARKS.length]
  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <rect width={width} height={height} className={t.ground} />
      {plate.name === 'web' && (
        <>
          <Mark name={next} x={-180} y={420} size={760} className={t.shape} />
          <Mark name={mark} x={1130} y={-160} size={620} className={t.shape} turn={30} />
          <Browser x={190} y={150} theme={t} mark={mark} />
          <Phone x={1180} y={330} scale={1.12} theme={other} mark={next} variant={0} />
        </>
      )}
      {plate.name === 'phones' && (
        <>
          <Mark name="d" x={60} y={-120} size={1240} className={t.shape} />
          <Phone x={210} y={270} scale={1.3} theme={t} mark={mark} variant={1} />
          <Phone x={612} y={110} scale={1.45} theme={other} mark={next} variant={0} />
          <Phone x={1056} y={270} scale={1.3} theme={t} mark={mark} variant={2} />
        </>
      )}
      {plate.name === 'board' && (
        <>
          <g transform="translate(150 130) rotate(-5 300 370)">
            <rect width="600" height="740" rx="18" className={t.paper} />
            <Mark name={mark} x={80} y={70} size={440} className={t.accent} />
            <Bar x={50} y={570} w={420} h={44} className={t.ink} />
            <Bar x={50} y={632} w={300} h={44} className={t.ink} />
          </g>
          <g transform="translate(850 110) rotate(4 280 180)">
            <rect width="560" height="340" rx="18" className={other.paper} />
            <Mark name={next} x={50} y={60} size={130} className={other.accent} />
            <Bar x={50} y={230} w={260} h={26} className={other.ink} />
            <Bar x={50} y={272} w={170} h={16} className={other.soft} />
          </g>
          <g transform="translate(900 530) rotate(-3 280 180)">
            <rect width="560" height="340" rx="18" className={t.accent} />
            <Mark name={mark} x={150} y={40} size={260} className={t.paper} />
          </g>
        </>
      )}
      {plate.name === 'poster' && (
        <>
          <rect x="110" y="110" width="680" height="980" className={t.paper} />
          <Mark name={mark} x={150} y={170} size={600} className={t.accent} />
          <Mark name={next} x={560} y={650} size={170} className={t.ink} />
          <Bar x={160} y={850} w={360} h={56} className={t.ink} />
          <Bar x={160} y={926} w={500} h={56} className={t.ink} />
          <Bar x={160} y={1020} w={220} className={t.soft} />
        </>
      )}
      {plate.name === 'screen' && (
        <>
          <Mark name={mark} x={-220} y={-120} size={900} className={t.shape} turn={20} />
          <Phone x={235} y={150} scale={1.66} theme={t} mark={next} variant={plate.theme} />
        </>
      )}
      {plate.name === 'brand' && Array.from({ length: 9 }, (_, index) => {
        const tone = index % 2 ? other : t
        return (
          <g key={index} transform={`translate(${(index % 3) * 400} ${Math.floor(index / 3) * 400})`}>
            <rect width="400.5" height="400.5" className={index % 4 === 0 ? tone.accent : tone.paper} />
            <Mark name={MARKS[(index + plate.theme * 2) % MARKS.length]} x={90} y={90} size={220} className={index % 4 === 0 ? tone.paper : tone.ink} />
          </g>
        )
      })}
    </svg>
  )
}
