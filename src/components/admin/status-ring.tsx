import type { ProjectStatus } from '@/lib/types'

const SEGMENTS: { status: ProjectStatus; label: string; stroke: string; swatch: string }[] = [
  { status: 'published', label: 'Publicados', stroke: 'stroke-ocean-blue-600', swatch: 'bg-ocean-blue-600' },
  { status: 'draft', label: 'Borradores', stroke: 'stroke-white', swatch: 'bg-white' },
  { status: 'archived', label: 'Archivados', stroke: 'stroke-iron-grey-600', swatch: 'bg-iron-grey-600' },
]

/** Anillo con el reparto real de proyectos. La leyenda repite cada cifra: el color no va solo. */
export function StatusRing({ projects }: { projects: { status: ProjectStatus }[] }) {
  const parts = SEGMENTS
    .map((segment) => ({ ...segment, total: projects.filter(({ status }) => status === segment.status).length }))
    .filter(({ status, total }) => status !== 'archived' || total > 0)
  const shown = parts.filter(({ total }) => total > 0)
  const gap = shown.length > 1 ? 1.5 : 0
  const arcs = shown.map((part, index) => ({
    ...part,
    length: (part.total / projects.length) * 100 - gap,
    offset: (shown.slice(0, index).reduce((sum, { total }) => sum + total, 0) / projects.length) * 100,
  }))
  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
      <div className="relative size-40" aria-hidden="true">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90 fill-none" strokeWidth={9}>
          {arcs.length === 0 && <circle cx={50} cy={50} r={44} className="stroke-white/10" />}
          {arcs.map(({ status, stroke, label, total, length, offset }) => (
            <circle key={status} cx={50} cy={50} r={44} pathLength={100} strokeDasharray={`${length} ${100 - length}`} strokeDashoffset={-offset} className={stroke}>
              <title>{`${label}: ${total}`}</title>
            </circle>
          ))}
        </svg>
        <span className="pointer-events-none absolute inset-0 grid place-content-center justify-items-center">
          <span className="text-4xl leading-none font-bold">{projects.length}</span>
          <span className="text-sm text-muted">en total</span>
        </span>
      </div>
      <dl className="grid flex-1 gap-2">
        {parts.map(({ status, label, swatch, total }) => (
          <div key={status} className="flex items-center gap-2.5">
            <span aria-hidden="true" className={`size-3 rounded-full ${swatch}`} />
            <dt className="flex-1">{label}</dt>
            <dd className="font-bold tabular-nums">{total}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
