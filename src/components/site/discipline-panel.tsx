import Image from 'next/image'
import type { Discipline, SiteImage } from '@/lib/site'
import { toolLogo } from '@/lib/tools'
import { Glyph } from './glyphs'
import { StatementFigure } from './statement-figures'

const FIGURES = [2, 3, 1, 0, 5, 4]
const tile = 'grid h-13 place-items-center rounded-2xl bg-carbon-black-500 text-white transition duration-300 ease-out hover:-translate-y-1 hover:-rotate-4 hover:bg-action'

/** Detalle de una disciplina: icono, texto, herramientas e imagen apoyada abajo a la derecha. */
export function DisciplinePanel({ item, index, image, imageUrl }: {
  item: Discipline
  index: number
  image?: SiteImage
  imageUrl: (path: string) => string
}) {
  return (
    <div className="@container relative flex flex-1 flex-col overflow-hidden rounded-[26px] bg-white p-[clamp(22px,3vw,44px)] text-carbon-black-500">
      <div className="z-1 flex flex-col items-start gap-5 max-lg:order-2 lg:max-w-[56%]">
        <span className="grid size-14 place-items-center rounded-[18px] bg-action text-white max-lg:absolute max-lg:top-5 max-lg:left-5 lg:size-[84px] lg:rounded-3xl">
          <Glyph name={item.glyph} className="size-[56%]" />
        </span>
        <h3 className="text-[clamp(2rem,8.4cqi,4.25rem)] leading-[1.04] tracking-[-.04em] [overflow-wrap:anywhere] uppercase">{item.title}</h3>
        {item.text && <p className="max-w-[30em] text-[1.125rem] leading-snug lg:text-xl">{item.text}</p>}
        {item.tools.length > 0 && (
          <ul aria-label={`Herramientas de ${item.title}`} className="flex flex-wrap gap-2.5">
            {item.tools.map((tool) => {
              const logo = toolLogo(tool)
              return (
                <li key={tool} className={`group/tool relative ${tile} ${logo ? 'w-13' : 'px-4 text-[.9375rem] font-medium'}`}>
                  {logo ? (
                    <>
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-current"><path d={logo} /></svg>
                      <span className="pointer-events-none absolute top-full left-1/2 z-1 mt-1.5 -translate-x-1/2 rounded-lg bg-carbon-black-500 px-2.5 py-1 text-sm whitespace-nowrap opacity-0 transition-opacity group-hover/tool:opacity-100">{tool}</span>
                    </>
                  ) : tool}
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <div className="max-lg:order-1 max-lg:mb-5 max-lg:h-[min(78vw,340px)] lg:absolute lg:right-[2%] lg:-bottom-3 lg:h-[92%] lg:w-[50%]">
        <div className="relative size-full lg:animate-figure">
          {image
            ? <Image src={imageUrl(image.path)} alt={image.alt} fill sizes="(max-width: 1024px) 90vw, 380px" className="object-contain object-bottom drop-shadow-[0_24px_28px_rgb(0_0_0/.22)] lg:object-right-bottom" />
            : <div className="absolute inset-x-[14%] bottom-[7%] h-[62%] lg:inset-x-[12%] lg:h-[46%]"><StatementFigure index={FIGURES[index % FIGURES.length]} /></div>}
        </div>
      </div>
    </div>
  )
}
