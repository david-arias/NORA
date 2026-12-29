import { moveItem } from '@/lib/move-item'
import { Icon } from './icons'
import { dangerButton, iconButton } from './ui'

/** Subir, bajar y quitar un elemento de una lista. */
export function ListActions<T>({
  items,
  index,
  name,
  disabled = false,
  removeLabel = 'Quitar',
  onChange,
  onRemove = () => onChange(items.filter((_, position) => position !== index)),
}: {
  items: T[]
  index: number
  name: string
  disabled?: boolean
  removeLabel?: string
  onChange: (items: T[]) => void
  onRemove?: () => void
}) {
  return (
    <div className="row-actions">
      <button type="button" className={iconButton} title="Mover arriba" disabled={index === 0} onClick={() => onChange(moveItem(items, index, -1))}>
        <Icon name="up" /><span className="sr-only">Mover arriba {name}</span>
      </button>
      <button type="button" className={iconButton} title="Mover abajo" disabled={index === items.length - 1} onClick={() => onChange(moveItem(items, index, 1))}>
        <Icon name="down" /><span className="sr-only">Mover abajo {name}</span>
      </button>
      <button type="button" className={dangerButton} title={removeLabel} disabled={disabled} onClick={onRemove}>
        <Icon name="trash" /><span className="sr-only">{removeLabel} {name}</span>
      </button>
    </div>
  )
}
