import { Arrow } from './project-tile'

/** Sello giratorio que lleva al proyecto publicado. */
export function RingLink({ href, label }: { href: string; label: string }) {
  const text = `${label} ✳ `
  const turns = Math.max(1, Math.round(30 / text.length))
  return (
    <a href={href} rel="noopener" aria-label={`${label}: ${new URL(href).hostname.replace(/^www\./, '')}`} className="group relative block w-[clamp(124px,11.5vw,164px)] flex-none rounded-full text-ink hover:text-ink">
      <svg viewBox="0 0 100 100" aria-hidden="true" className="block w-full animate-[spin_24s_linear_infinite] overflow-visible">
        <defs><path id="sello-proyecto" d="M10 50a40 40 0 1 1 80 0a40 40 0 1 1-80 0" /></defs>
        <text className="fill-ink text-[9px] font-medium uppercase">
          <textPath href="#sello-proyecto" textLength="248" lengthAdjust="spacing">{text.repeat(turns)}</textPath>
        </text>
      </svg>
      <span aria-hidden="true" className="absolute inset-[24%] grid place-items-center rounded-r-full bg-ink text-ground transition duration-500 ease-expo group-hover:scale-108 group-hover:bg-accent">
        <Arrow className="w-[42%] transition duration-450 ease-expo group-hover:rotate-45" />
      </span>
    </a>
  )
}
