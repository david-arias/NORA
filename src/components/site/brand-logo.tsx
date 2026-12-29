import type { Brand, SiteImage } from '@/lib/site'
import { initials, toolLogo } from '@/lib/tools'

/**
 * Logo subido. Con sus colores es una imagen normal; si no, su silueta recorta el color del texto,
 * así todos comparten la línea gráfica del sitio.
 */
function Uploaded({ url, color, className }: { url: string; color: boolean; className: string }) {
  if (color) {
    // eslint-disable-next-line @next/next/no-img-element -- ya se sube recortado y a su tamaño
    return <img src={url} alt="" loading="lazy" decoding="async" draggable={false} className={`object-contain ${className}`} />
  }
  return (
    <span
      style={{ maskImage: `url("${url}")` }}
      className={`block bg-current mask-contain mask-center mask-no-repeat ${className}`}
    />
  )
}

/** Logo de una herramienta: el subido, el de la lista o sus iniciales. Es decorativo: el nombre va aparte. */
export function ToolLogo({ tool, url, className }: { tool: Pick<Brand, 'name' | 'color'>; url: string | null; className: string }) {
  if (url) return <span aria-hidden="true" className={`block ${className}`}><Uploaded url={url} color={tool.color} className="size-full" /></span>
  const logo = toolLogo(tool.name)
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`fill-current ${className}`}>
      {logo ? <path d={logo} /> : (
        <text x="12" y="12.5" textAnchor="middle" dominantBaseline="central" className="text-[15px] font-bold tracking-tight">{initials(tool.name)}</text>
      )}
    </svg>
  )
}

/** Logo de un equipo. Los anchos y los cuadrados ocupan una superficie parecida. */
export function TeamLogo({ logo, url, color }: { logo: Pick<SiteImage, 'width' | 'height'>; url: string; color: boolean }) {
  const ratio = logo.width / logo.height
  return (
    <span className="mx-auto block max-w-full" style={{ width: Math.round(Math.min(200, Math.sqrt(7000 * ratio))), aspectRatio: ratio }}>
      <Uploaded url={url} color={color} className="size-full" />
    </span>
  )
}
