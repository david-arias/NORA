'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { deleteProject, saveProject } from '@/app/admin/actions'
import type { ProjectInput } from '@/lib/project-form'
import { publishChecks } from '@/lib/publish-check'
import type { Discipline } from '@/lib/site'
import type { AdminProject, GalleryStyle, ProjectStatus } from '@/lib/types'
import { HighlightsEditor, type HighlightDraft } from './highlights-editor'
import { Icon } from './icons'
import { ImageManager, type ImageDraft } from './image-manager'
import { MetadataEditor, type MetadataDraft } from './metadata-editor'
import { SaveBar, type SaveMessage } from './save-bar'
import { plainName } from '@/lib/tools'
import { Card, PageTitle, StatusPill } from './ui'

type Fields = Omit<ProjectInput, 'metadata' | 'images' | 'technologies' | 'highlights'> & { technologies: string }

const toFields = (project: AdminProject): Fields => ({
  slug: project.slug,
  title: project.title,
  summary: project.summary ?? '',
  problem: project.problem ?? '',
  role: project.role ?? '',
  solution: project.solution ?? '',
  outcome: project.outcome ?? '',
  technologies: project.technologies.join(', '),
  discipline: project.discipline,
  tagline: project.tagline ?? '',
  gallery_style: project.gallery_style,
  is_sample: project.is_sample,
  started_on: project.started_on,
  ended_on: project.ended_on,
  is_featured: project.is_featured,
  sort_order: project.sort_order,
  permission_confirmed: project.permission_confirmed,
  status: project.status,
})

const toImageDraft = (image: AdminProject['images'][number]): ImageDraft => ({
  id: image.id,
  alt_text: image.alt_text ?? '',
  caption: image.caption ?? '',
  is_cover: image.is_cover,
})

const GALLERY_STYLES: { id: GalleryStyle; label: string; hint: string; art: [number, number, number, number][] }[] = [
  { id: 'carousel', label: 'Carrusel', hint: 'De lado a lado, todas con la misma altura. Mezcla bien pantallas, celulares y carteles.', art: [[-14, 18, 36, 34], [28, 10, 70, 50], [104, 18, 24, 34], [134, 18, 44, 34]] },
  { id: 'mosaic', label: 'Mosaico', hint: 'Todas a la vista, en filas que se acomodan a cada proporción sin recortarlas.', art: [[12, 6, 136, 28], [12, 38, 60, 26], [76, 38, 20, 26], [100, 38, 48, 26]] },
]

export function ProjectEditor({
  project,
  imageUrls,
  orphanCount,
  disciplines,
  tools,
}: {
  project: AdminProject
  imageUrls: Record<string, string>
  orphanCount: number
  disciplines: Discipline[]
  /** Nombres de la biblioteca de herramientas. */
  tools: string[]
}) {
  const [fields, setFields] = useState(() => toFields(project))
  const [metadata, setMetadata] = useState<MetadataDraft[]>(() =>
    project.metadata.map((item, index) => ({ ...item, key: index })),
  )
  const [highlights, setHighlights] = useState<HighlightDraft[]>(() => project.highlights.map((item, index) => ({ ...item, key: index })))
  const [imageDrafts, setImageDrafts] = useState(() => project.images.map(toImageDraft))
  const [dirty, setDirty] = useState(false)
  const [message, setMessage] = useState<SaveMessage>(null)
  const [pending, startTransition] = useTransition()

  // Subir o borrar actualiza la lista del servidor; se conservan los textos sin guardar.
  const images = [
    ...imageDrafts.filter((draft) => project.images.some((image) => image.id === draft.id)),
    ...project.images.filter((image) => !imageDrafts.some((draft) => draft.id === image.id)).map(toImageDraft),
  ]

  function edited() {
    setDirty(true)
    setMessage(null)
  }
  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((current) => ({ ...current, [key]: value }))
    edited()
  }

  const technologies = fields.technologies
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  const checks = publishChecks({ ...fields, technologies, highlights, images, metadata })

  function save(status: ProjectStatus) {
    setMessage(null)
    startTransition(async () => {
      try {
        const result = await saveProject(project.id, {
          ...fields,
          status,
          technologies,
          highlights: highlights.map(({ title, text }) => ({ title, text })),
          metadata: metadata.map(({ label, value, kind, is_public }) => ({
            label: label.trim(),
            value: value.trim(),
            kind,
            is_public,
          })),
          images,
        })
        if (!result.ok) return setMessage({ ok: false, text: result.error })
        setFields((current) => ({ ...current, status }))
        setDirty(false)
        setMessage({
          ok: true,
          text: status === 'published' ? 'Guardado. Ya se ve en el sitio.' : 'Guardado.',
        })
      } catch {
        setMessage({ ok: false, text: 'No hay conexión. Tus cambios siguen en pantalla; vuelve a intentarlo.' })
      }
    })
  }

  function remove() {
    if (!window.confirm(`¿Borrar «${project.title}» y todas sus imágenes? No se puede deshacer.`)) return
    startTransition(async () => {
      const result = await deleteProject(project.id)
      if (result && !result.ok) setMessage({ ok: false, text: result.error })
    })
  }

  const isPublished = fields.status === 'published'
  const text = (key: 'summary' | 'problem' | 'role' | 'solution' | 'outcome', label: string, hint?: string) => (
    <label className="field">
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <textarea
        value={fields[key]}
        rows={key === 'summary' || key === 'role' ? 2 : 4}
        maxLength={key === 'summary' ? 300 : undefined}
        onChange={(event) => set(key, event.target.value)}
      />
    </label>
  )

  return (
    <form
      className="grid gap-7"
      onSubmit={(event) => {
        event.preventDefault()
        save(fields.status)
      }}
    >
      <Link
        href="/admin/proyectos"
        className="-mb-4 inline-flex min-h-11 w-fit items-center gap-1.5 text-muted no-underline hover:text-ink"
      >
        <Icon name="arrow" className="size-4 rotate-180" />
        Proyectos
      </Link>
      <PageTitle title={project.title}>
        <div className="flex flex-wrap items-center gap-3">
          <StatusPill status={fields.status} />
          <Link className="button button-quiet" href={`/admin/proyectos/${project.id}/vista-previa`} target="_blank">
            <Icon name="eye" />
            Vista previa
          </Link>
        </div>
      </PageTitle>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-5">
          <Card title="Ficha">
            <label className="field">
              Título
              <input value={fields.title} required maxLength={120} onChange={(e) => set('title', e.target.value)} />
            </label>
            <label className="field">
              <span>
                Dirección<small>Cambiarla rompe los enlaces que ya hayas compartido.</small>
              </span>
              <input
                value={fields.slug}
                required
                maxLength={80}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                title="Minúsculas, números y guiones"
                onChange={(e) => set('slug', e.target.value)}
              />
            </label>
            <label className="field">
              <span>
                Tipo de proyecto<small>Dos o tres palabras: «Identidad de marca», «App móvil». Vacío muestra la disciplina.</small>
              </span>
              <input value={fields.tagline} maxLength={80} onChange={(e) => set('tagline', e.target.value)} />
            </label>
            {text('summary', 'Resumen', 'Aparece en la portada y en buscadores.')}
          </Card>
          <Card title="Historia del proyecto">
            {text('problem', 'Problema')}
            {text('role', 'Tu papel')}
            {text('solution', 'Solución')}
            {text('outcome', 'Resultado', 'Opcional. Solo resultados que puedas demostrar.')}
          </Card>
          <HighlightsEditor
            items={highlights}
            onChange={(next) => {
              setHighlights(next)
              edited()
            }}
          />
          <ImageManager
            projectId={project.id}
            images={images}
            urls={imageUrls}
            altRequired={project.status === 'published'}
            orphanCount={orphanCount}
            onChange={(next) => {
              setImageDrafts(next)
              edited()
            }}
          />
          <Card title="Cómo se ven las imágenes" hint="La portada abre la ficha a todo el ancho. Las demás forman la galería, en el orden en que están arriba.">
            <fieldset className="m-0 grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Estilo de la galería</legend>
              {GALLERY_STYLES.map(({ id, label, hint, art }) => (
                <label
                  key={id}
                  className={`grid cursor-pointer content-start gap-3 rounded-2xl border p-4 transition-colors focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-accent ${fields.gallery_style === id ? 'border-accent bg-ocean-blue-400/30' : 'border-white/10 bg-black/20 hover:border-white/25'}`}
                >
                  <input type="radio" name="gallery" className="sr-only" checked={fields.gallery_style === id} onChange={() => set('gallery_style', id)} />
                  <svg viewBox="0 0 160 70" aria-hidden="true" className="w-full rounded-lg bg-black/40 fill-accent">
                    {art.map(([x, y, width, height]) => <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} rx="4" />)}
                  </svg>
                  <span className="font-medium">{label}<small className="mt-1 block text-[.9375rem] font-normal text-muted">{hint}</small></span>
                </label>
              ))}
            </fieldset>
          </Card>
          <MetadataEditor
            items={metadata}
            onChange={(next) => {
              setMetadata(next)
              edited()
            }}
          />
        </div>

        <div className="grid gap-5">
          <Card
            title="Publicación"
            hint={
              isPublished ? 'Está en el sitio. Estos puntos tienen que seguir completos.' : 'Lo que hace falta para publicarlo.'
            }
          >
            <ul className="grid gap-2.5">
              {checks.map(({ label, done }) => (
                <li key={label} className={`flex items-start gap-2.5 ${done ? 'text-muted' : ''}`}>
                  <Icon name={done ? 'published' : 'pending'} className={`mt-0.5 size-5 ${done ? 'text-accent' : ''}`} />
                  <span>
                    {label}
                    <span className="sr-only">: {done ? 'completo' : 'pendiente'}</span>
                  </span>
                </li>
              ))}
            </ul>
            <label className="check">
              <input
                type="checkbox"
                checked={fields.permission_confirmed}
                onChange={(e) => set('permission_confirmed', e.target.checked)}
              />
              Tengo permiso para mostrar los nombres, imágenes y datos de este proyecto
            </label>
            <label className="check">
              <input type="checkbox" checked={fields.is_sample} onChange={(e) => set('is_sample', e.target.checked)} />
              <span>
                Es un proyecto de ejemplo
                <small className="block text-[.9375rem] text-muted">El sitio lo rotula «Ejemplo» y dibuja láminas mientras no tenga imágenes. Desmárcalo cuando pongas tu proyecto real.</small>
              </span>
            </label>
          </Card>
          <Card title="Detalles">
            <label className="field">
              <span>
                Disciplina<small>Ordena los filtros de la página de proyectos.</small>
              </span>
              <select
                value={disciplines.some(({ id }) => id === fields.discipline) ? fields.discipline! : ''}
                onChange={(e) => set('discipline', e.target.value || null)}
              >
                <option value="">Sin disciplina</option>
                {disciplines.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>
                Herramientas y tecnologías<small>Separadas por comas. Salen con el logo que tengan en tu biblioteca.</small>
              </span>
              <input value={fields.technologies} onChange={(e) => set('technologies', e.target.value)} />
            </label>
            {tools.length > 0 && (
              <details>
                <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4">Elegir de tu biblioteca</summary>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {tools.map((name) => {
                    const same = (item: string) => plainName(item) === plainName(name)
                    const chosen = technologies.some(same)
                    return (
                      <button
                        key={name}
                        type="button"
                        aria-pressed={chosen}
                        onClick={() => set('technologies', (chosen ? technologies.filter((item) => !same(item)) : [...technologies, name]).join(', '))}
                        className={`min-h-11 rounded-full border px-3.5 text-[.9375rem] transition-colors ${chosen ? 'border-accent bg-ocean-blue-400/40' : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'}`}
                      >
                        {name}
                      </button>
                    )
                  })}
                </div>
              </details>
            )}
            <div className="columns">
              <label className="field">
                Inicio
                <input type="date" value={fields.started_on ?? ''} onChange={(e) => set('started_on', e.target.value || null)} />
              </label>
              <label className="field">
                Fin
                <input type="date" value={fields.ended_on ?? ''} onChange={(e) => set('ended_on', e.target.value || null)} />
              </label>
            </div>
            <label className="field">
              <span>
                Posición<small>Los números bajos van primero.</small>
              </span>
              <input
                type="number"
                step={1}
                value={fields.sort_order}
                onChange={(e) => set('sort_order', Math.trunc(e.target.valueAsNumber) || 0)}
              />
            </label>
            <label className="check">
              <input type="checkbox" checked={fields.is_featured} onChange={(e) => set('is_featured', e.target.checked)} />
              Destacar en la portada
            </label>
          </Card>
          <Card title="Borrar" hint="Se borran la ficha y todas sus imágenes. No se puede deshacer.">
            <button
              type="button"
              className="button button-quiet w-fit text-danger hover:text-danger"
              onClick={remove}
              disabled={pending}
            >
              <Icon name="trash" />
              Borrar proyecto
            </button>
          </Card>
        </div>
      </div>

      <SaveBar dirty={dirty} pending={pending} message={message}>
        {isPublished ? (
          <button type="button" className="button button-quiet" onClick={() => save('draft')} disabled={pending}>
            Retirar del sitio
          </button>
        ) : (
          <button type="button" className="button button-quiet" onClick={() => save('published')} disabled={pending}>
            Guardar y publicar
          </button>
        )}
        <button className="button" disabled={pending}>
          Guardar
        </button>
      </SaveBar>
    </form>
  )
}
