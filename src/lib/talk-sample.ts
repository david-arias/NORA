import { SAMPLE_DEFS, SAMPLE_DRAWINGS } from './character-sample'
import type { TalkArt } from './talk'

// Personaje provisional que saluda: el mismo del menú, con cuerpo y brazo. Lienzo de 900 × 1200.
const HEAD = 'translate(275 20) scale(.57)'
const { body, eyes, pupils, head, front, lids } = SAMPLE_DRAWINGS
const neck = body.slice(0, body.indexOf('/>') + 2)
const finger = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1}L${x2} ${y2}`

export const TALK_DRAWINGS = {
  arm: `<path d="M235 760L196 440" fill="none" stroke="#58bef4" stroke-width="86" stroke-linecap="round"/>
<path d="${finger(152, 350, 128, 236)}${finger(180, 340, 172, 206)}${finger(212, 342, 220, 212)}${finger(240, 360, 264, 250)}" fill="none" stroke="#90d3f8" stroke-width="35" stroke-linecap="round"/>
<path d="M236 420Q286 400 308 338" fill="none" stroke="#90d3f8" stroke-width="37" stroke-linecap="round"/>
<path d="M134 350Q196 312 257 350V420Q250 480 196 480T134 420Z" fill="#90d3f8"/>
<path d="M160 398Q196 372 232 398" fill="none" stroke="#21a8f1" stroke-width="7" stroke-linecap="round"/>`,
  body: `<path d="M772 690Q830 880 806 1080" fill="none" stroke="#58bef4" stroke-width="84" stroke-linecap="round"/>
<path d="M722 640L784 826" fill="none" stroke="#8f9692" stroke-width="146" stroke-linecap="round"/>
<g transform="${HEAD}">${neck}</g>
<path d="M506 520H614V600H506Z" fill="#21a8f1"/>
<path d="M430 655L240 752" fill="none" stroke="#dadcdb" stroke-width="150" stroke-linecap="round"/>
<path d="M330 600Q400 556 494 540Q560 610 626 540Q730 556 780 600Q800 900 790 1200H350Q360 900 330 600Z" fill="url(#top)"/>
<path d="M500 790H566A80 80 0 0 1 566 950H500Z" fill="#0d87c9"/>
<g transform="${HEAD}">${eyes}${pupils}${head}${front}</g>`,
  face: `<g transform="${HEAD}">${lids}<path d="M404 652Q500 690 596 652Q590 764 500 766T404 652Z" fill="#002f49"/><path d="M426 664Q500 690 574 664L568 690Q500 712 432 690Z" fill="#fff"/></g>`,
}

const svg = (drawing: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 900 1200">${SAMPLE_DEFS}${drawing}</svg>`
const uri = (drawing: string) => `data:image/svg+xml,${encodeURIComponent(svg(drawing))}`

export const sampleTalk: TalkArt = {
  ratio: 3 / 4,
  body: uri(TALK_DRAWINGS.body),
  arm: uri(TALK_DRAWINGS.arm),
  face: uri(TALK_DRAWINGS.face),
}
