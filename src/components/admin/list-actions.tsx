import { moveItem } from '@/lib/move-item'

/** Subir, bajar y quitar un elemento de una lista. */
export function ListActions<T>({
  items,
  index,
  name,
  onChange,
}: {
  items: T[]
  index: number
  name: string
  onChange: (items: T[]) => void
}) {
  const hidden = <span className="sr-only"> {name}</span>
  return (
    <div className="row-actions">
      <button type="button" className="link-button" disabled={index === 0} onClick={() => onChange(moveItem(items, index, -1))}>
        Mover arriba{hidden}
      </button>
      <button type="button" className="link-button" disabled={index === items.length - 1} onClick={() => onChange(moveItem(items, index, 1))}>
        Mover abajo{hidden}
      </button>
      <button type="button" className="link-button danger" onClick={() => onChange(items.filter((_, position) => position !== index))}>
        Quitar{hidden}
      </button>
    </div>
  )
}
