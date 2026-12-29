import { mosaicRows } from '@/lib/images/layout'
import type { Shot } from '@/lib/shots'
import { ShotImage } from './shot-image'
import { OpenShot } from './viewer'

/** Filas que llenan el ancho sin recortar ninguna imagen. En el celular, las apaisadas van una debajo de otra. */
export function Mosaic({ shots, label }: { shots: Shot[]; label: string }) {
  return (
    <ul aria-label={label} className="grid gap-[clamp(12px,1.6vw,24px)]">
      {mosaicRows(shots).map((row) => {
        const stacked = row.length > 1 && (row.length > 2 || row.some(({ width, height }) => width > height * 1.1))
        return (
          <li key={row[0].id}>
            <ul className={`flex items-start justify-center gap-[clamp(12px,1.6vw,24px)] ${stacked ? 'max-sm:flex-col' : ''}`}>
              {row.map((shot) => {
                const ratio = shot.width / shot.height
                return (
                  <li
                    key={shot.id}
                    className={`reveal ${stacked ? 'max-sm:w-full' : ''}`}
                    // Una vertical sola no debe pasar de lo que cabe en pantalla.
                    style={{ flex: `${ratio} 1 0%`, maxWidth: row.length === 1 ? `max(${(ratio * 92).toFixed(1)}svh, 60%)` : undefined }}
                  >
                    <figure>
                      <OpenShot shot={shot} position={shots.indexOf(shot) + 1} style={{ aspectRatio: ratio }} className="group block w-full overflow-hidden rounded-[clamp(16px,2vw,26px)] bg-surface">
                        <ShotImage
                          shot={shot}
                          alt=""
                          sizes={row.length === 1 ? '(max-width: 1360px) 92vw, 1240px' : '(max-width: 639px) 92vw, 46vw'}
                          className="size-full object-cover transition duration-900 ease-expo group-hover:scale-[1.03]"
                        />
                      </OpenShot>
                      {shot.caption && <figcaption className="mt-3 text-muted">{shot.caption}</figcaption>}
                    </figure>
                  </li>
                )
              })}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}
