import type { ProjectStatus } from '@/lib/types'
import { Icon, type IconName } from './icons'

export const iconButton =
  'inline-grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-ink no-underline transition-colors hover:border-white/25 hover:bg-white/10 hover:text-ink disabled:opacity-35 disabled:hover:border-white/10 disabled:hover:bg-white/5'
export const dangerButton = `${iconButton} hover:border-danger/50 hover:text-danger`
/** Un elemento dentro de una tarjeta con lista. */
export const box = 'm-0 grid content-start gap-4 rounded-2xl border border-white/10 bg-black/20 p-4'

/** Tarjeta de cristal con título, ayuda y contenido. */
export function Card({
  title,
  hint,
  action,
  className = '',
  children,
}: {
  title: string
  hint?: string
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section className={`pane grid content-start gap-5 p-5 sm:p-6 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="grid gap-1.5">
          <h2>{title}</h2>
          {hint && <p className="text-[.9375rem] text-muted">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function PageTitle({ title, hint, children }: { title: string; hint?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="grid gap-2">
        <h1>{title}</h1>
        {hint && <p className="text-muted">{hint}</p>}
      </div>
      {children}
    </div>
  )
}

export const STATUS: Record<ProjectStatus, { label: string; icon: IconName; tone: string }> = {
  published: { label: 'Publicado', icon: 'published', tone: 'border-ocean-blue-500/60 bg-ocean-blue-200/90 text-ocean-blue-900' },
  draft: { label: 'Borrador', icon: 'draft', tone: 'border-iron-grey-600 bg-iron-grey-200/90 text-iron-grey-900' },
  archived: { label: 'Archivado', icon: 'folder', tone: 'border-iron-grey-500 bg-carbon-black-300/90 text-iron-grey-800' },
}

export function StatusPill({ status }: { status: ProjectStatus }) {
  const { label, icon, tone } = STATUS[status]
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-medium ${tone}`}>
      <Icon name={icon} className="size-4" />{label}
    </span>
  )
}
