import Image from 'next/image'
import { itemSlot, type Discipline, type Site } from '@/lib/site'
import { ToolLogo } from './brand-logo'
import { Glyph } from './glyphs'
import { StatementFigure } from './statement-figures'
import { longestWord } from './ui'

const FIGURES = [2, 3, 1, 0, 5, 4]

/** Detalle de una disciplina: icono, texto, herramientas e imagen apoyada abajo a la derecha. */
export function DisciplinePanel({ site, item, index, imageUrl }: {
  site: Site
  item: Discipline
  index: number
  imageUrl: (path: string) => string
}) {
  const image = site.images[itemSlot('discipline', item.id)]
  const tools = item.tools.flatMap((id) => site.tools.find((tool) => tool.id === id) ?? [])
  return (
    <div className="@container relative flex flex-1 flex-col rounded-[26px] bg-white p-[clamp(22px,3vw,44px)] text-carbon-black-500">
      <div className="z-1 flex flex-col items-start gap-5 max-lg:order-2 lg:max-w-[56%]">
        <span className="grid size-14 place-items-center rounded-[18px] bg-action text-white max-lg:absolute max-lg:top-5 max-lg:left-5 lg:size-[84px] lg:rounded-3xl">
          <Glyph name={item.glyph} className="size-[56%]" />
        </span>
        <h3 style={{ '--word': longestWord(item.title) } as React.CSSProperties} className="text-[min(clamp(2rem,8.4cqi,4.25rem),calc(150cqi/var(--word)))] leading-[1.04] tracking-[-.04em] [overflow-wrap:anywhere] uppercase lg:w-[140%] lg:text-[min(clamp(2rem,8.4cqi,4.25rem),calc(118cqi/var(--word)))]">{item.title}</h3>
        {item.text && <p className="max-w-[30em] text-[1.125rem] leading-snug lg:text-xl">{item.text}</p>}
        {tools.length > 0 && (
          <ul aria-label={`Herramientas de ${item.title}`} className="flex flex-wrap gap-2.5">
            {tools.map((tool) => {
              const logo = site.images[itemSlot('tool', tool.id)]
              return (
                <li key={tool.id}>
                  {/* Es un botón para que el nombre salga también con el teclado o al tocarlo. */}
                  <button type="button" aria-label={tool.name} className="group/tool relative block cursor-default rounded-2xl">
                    <span className="grid size-13 place-items-center rounded-2xl bg-carbon-black-500 text-white transition duration-300 ease-out group-hover/tool:-translate-y-1 group-hover/tool:-rotate-4 group-hover/tool:bg-action group-focus/tool:bg-action">
                      <ToolLogo tool={tool} url={logo ? imageUrl(logo.path) : null} className="size-6" />
                    </span>
                    <span aria-hidden="true" className="pointer-events-none absolute bottom-[calc(100%+12px)] left-1/2 z-2 w-max max-w-36 -translate-x-1/2 translate-y-1.5 rounded-2xl bg-carbon-black-500 px-3.5 py-2 text-center text-[.9375rem] leading-tight font-medium text-white opacity-0 transition duration-200 after:absolute after:top-full after:left-1/2 after:size-2.5 after:-translate-1/2 after:rotate-45 after:rounded-[2px] after:bg-inherit group-hover/tool:translate-y-0 group-hover/tool:opacity-100 group-focus/tool:translate-y-0 group-focus/tool:opacity-100">
                      {tool.name}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      {/* El recorte va en esta capa y no en la tarjeta, que taparía los nombres de las herramientas. */}
      <div className="max-lg:order-1 max-lg:mb-5 lg:pointer-events-none lg:absolute lg:inset-0 lg:overflow-hidden lg:rounded-[26px]">
        <div className="max-lg:h-[min(78vw,340px)] lg:absolute lg:right-[2%] lg:-bottom-3 lg:h-[92%] lg:w-[50%]">
          <div className="relative size-full lg:animate-figure">
            {image
              ? <Image src={imageUrl(image.path)} alt={image.alt} fill sizes="(max-width: 1024px) 90vw, 380px" className="object-contain object-bottom drop-shadow-[0_24px_28px_rgb(0_0_0/.22)] lg:object-right-bottom" />
              : <div className="absolute inset-x-[14%] bottom-[7%] h-[62%] lg:inset-x-[12%] lg:h-[46%]"><StatementFigure index={FIGURES[index % FIGURES.length]} /></div>}
          </div>
        </div>
      </div>
    </div>
  )
}
