import { itemSlot, type Site } from '@/lib/site'
import { ToolLogo } from './brand-logo'
import { Crosses } from './crosses'
import { Marquee } from './marquee'

/** Cinta azul con las tecnologías marcadas en la biblioteca de herramientas. */
export function TechBand({ site, imageUrl }: { site: Site; imageUrl: (path: string) => string }) {
  const tools = site.tools.filter(({ band }) => band)
  if (tools.length === 0) return null
  return (
    <section aria-label="Tecnologías que uso" className="relative mb-[clamp(72px,10vw,150px)] border-y border-iron-grey-300 py-[clamp(36px,4.5vw,64px)]">
      <Crosses />
      <ul className="sr-only">{tools.map(({ id, name }) => <li key={id}>{name}</li>)}</ul>
      <Marquee
        items={tools.map((tool) => {
          const image = site.images[itemSlot('tool', tool.id)]
          return (
            <span key={tool.id} className="flex items-center gap-[.45em] lowercase">
              <ToolLogo tool={tool} url={image ? imageUrl(image.path) : null} className="size-[.95em] shrink-0" />
              {tool.name}
            </span>
          )
        })}
      />
    </section>
  )
}
