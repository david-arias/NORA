import { count, fileSize } from '@/lib/format'
import { STORAGE_LIMIT, storageUse, type MediaItem } from '@/lib/media'
import { Icon } from './icons'

/** Espacio ocupado y libre en el almacenamiento de Supabase. Avisa a partir del 80 %. */
export function StorageMeter({ items }: { items: MediaItem[] }) {
  const { used, free, percent, unusedCount, unusedBytes } = storageUse(items)
  const share = new Intl.NumberFormat('es', { maximumFractionDigits: 1 }).format(percent)
  const tight = percent >= 80
  return (
    <section aria-labelledby="storage-title" className="pane grid gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="grid gap-1">
          <h2 id="storage-title">Espacio del servidor</h2>
          <p className="text-muted">Usas el {share} % de {fileSize(STORAGE_LIMIT)}.</p>
        </div>
        <dl className="flex gap-8">
          <div className="grid gap-0.5">
            <dt className="flex items-center gap-2 text-sm text-muted">
              <span aria-hidden="true" className={`size-2.5 rounded-full ${tight ? 'bg-danger' : 'bg-accent'}`} />Ocupado
            </dt>
            <dd className="text-2xl font-bold">{fileSize(used)}</dd>
          </div>
          <div className="grid gap-0.5">
            <dt className="flex items-center gap-2 text-sm text-muted">
              <span aria-hidden="true" className="size-2.5 rounded-full border border-white/40 bg-white/15" />Libre
            </dt>
            <dd className="text-2xl font-bold">{fileSize(free)}</dd>
          </div>
        </dl>
      </div>
      <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-white/15">
        <div className={`h-full rounded-full ${tight ? 'bg-danger' : 'bg-accent'}`} style={{ width: `${percent}%`, minWidth: used ? '0.75rem' : 0 }} />
      </div>
      {tight && (
        <p className="flex items-start gap-2 text-danger">
          <Icon name="alert" className="mt-0.5 size-5" />Queda poco espacio. Si se llena, Supabase puede bloquear la subida y la descarga de imágenes.
        </p>
      )}
      <p className="max-w-none text-[.9375rem] text-muted">
        {unusedCount > 0 && `Puedes liberar ${fileSize(unusedBytes)} si borras ${count(unusedCount, 'imagen', 'imágenes')} sin usar. `}
        El límite es el del plan gratuito de Supabase y lo comparten todos los proyectos de tu organización. Aquí solo se cuentan las imágenes de NORA.
      </p>
    </section>
  )
}
