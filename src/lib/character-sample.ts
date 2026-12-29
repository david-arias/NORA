import type { CharacterArt, CharacterLayer } from './character'

// Personaje provisional, dibujado con la D del sitio y la paleta de NORA.
// Se ve en el menú hasta que se sube la cabeza desde el panel.
export const SAMPLE_DEFS = `<defs>
<radialGradient id="skin" cx=".42" cy=".34" r=".78"><stop offset="0" stop-color="#c7e9fb"/><stop offset=".5" stop-color="#90d3f8"/><stop offset="1" stop-color="#21a8f1"/></radialGradient>
<radialGradient id="ear" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#0d87c9"/><stop offset="1" stop-color="#58bef4"/></radialGradient>
<linearGradient id="neck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#085179"/><stop offset=".6" stop-color="#21a8f1"/></linearGradient>
<linearGradient id="top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b4b9b6"/></linearGradient>
<linearGradient id="hair" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#007fc8"/><stop offset="1" stop-color="#002f49"/></linearGradient>
<linearGradient id="lock" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#16aaff"/><stop offset="1" stop-color="#004c78"/></linearGradient>
<radialGradient id="ball" cx=".5" cy=".62" r=".6"><stop offset=".55" stop-color="#ffffff"/><stop offset="1" stop-color="#b4b9b6"/></radialGradient>
<radialGradient id="iris" cx=".5" cy=".65" r=".6"><stop offset="0" stop-color="#0d87c9"/><stop offset="1" stop-color="#002f49"/></radialGradient>
<radialGradient id="blush" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0d87c9" stop-opacity=".45"/><stop offset="1" stop-color="#0d87c9" stop-opacity="0"/></radialGradient>
</defs>`

const FACE = 'M250 400C250 210 345 130 500 130S750 210 750 400V520C750 690 640 800 500 800S250 690 250 520Z'
const hole = (x: number) => `M${x - 66} 470a66 72 0 1 0 132 0a66 72 0 1 0-132 0Z`
const both = (draw: (x: number) => string) => draw(392) + draw(608)
/** Un mechón: la D girada, con la punta redonda hacia abajo. */
const lock = (x: number, y: number, width: number, height: number, turn: number) =>
  `<path d="M0 0H${width}V${height - width / 2}A${width / 2} ${width / 2} 0 0 1 0 ${height - width / 2}Z" fill="url(#lock)" transform="translate(${x} ${y}) rotate(${turn} ${width / 2} 0)"/>`

export const SAMPLE_DRAWINGS: Record<CharacterLayer, string> = {
  body: `<path d="M405 640H595V900H405Z" fill="url(#neck)"/><path d="M130 1000C130 900 260 868 392 852C420 910 580 910 608 852C740 868 870 900 870 1000Z" fill="url(#top)"/>`,
  eyes: both((x) => `<ellipse cx="${x}" cy="470" rx="74" ry="80" fill="url(#ball)"/>`),
  pupils: both((x) => `<circle cx="${x}" cy="474" r="38" fill="url(#iris)"/><circle cx="${x}" cy="474" r="19" fill="#050505"/><circle cx="${x + 14}" cy="458" r="10" fill="#fff"/>`),
  lids: both((x) => `<ellipse cx="${x}" cy="470" rx="76" ry="82" fill="#6cc6f6"/><path d="M${x - 52} 486Q${x} 520 ${x + 52} 486" fill="none" stroke="#003e62" stroke-width="9" stroke-linecap="round"/>`),
  head: `<path d="M300 420A78 86 0 1 0 300 592Z" fill="url(#ear)"/><path d="M700 420A78 86 0 1 1 700 592Z" fill="url(#ear)"/>
<path d="M222 470C200 200 330 80 500 80S800 200 778 470L735 500V330H265V500Z" fill="url(#hair)"/>
<path fill-rule="evenodd" d="${FACE}${hole(392)}${hole(608)}" fill="url(#skin)"/>
<ellipse cx="330" cy="606" rx="70" ry="46" fill="url(#blush)"/><ellipse cx="670" cy="606" rx="70" ry="46" fill="url(#blush)"/>
<path d="M418 672Q505 742 590 662" fill="none" stroke="#003e62" stroke-width="13" stroke-linecap="round"/>`,
  front: `<path d="M474 500H498A44 44 0 0 1 498 590H474Z" fill="#21a8f1" transform="rotate(90 494 545)"/>
<path d="M322 366Q388 326 452 362M548 362Q612 326 678 366" fill="none" stroke="#002f49" stroke-width="22" stroke-linecap="round"/>
${lock(262, 206, 84, 170, 8)}${lock(330, 138, 96, 186, 8)}${lock(424, 118, 98, 176, 2)}${lock(520, 122, 98, 170, -6)}${lock(612, 146, 92, 178, -12)}${lock(662, 214, 76, 158, -8)}
<path d="M236 330C236 170 340 66 512 66S772 176 764 340C730 250 660 214 560 206C440 196 300 220 236 330Z" fill="url(#hair)"/>`,
}

const svg = (drawing: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1600" viewBox="0 0 1000 1000">${SAMPLE_DEFS}${drawing}</svg>`

export const sampleCharacter: CharacterArt = {
  ratio: 1,
  layers: Object.fromEntries(
    Object.entries(SAMPLE_DRAWINGS).map(([layer, drawing]) => [layer, `data:image/svg+xml,${encodeURIComponent(svg(drawing))}`]),
  ),
}
