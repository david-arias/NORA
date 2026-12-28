'use client'

import Link from 'next/link'
import { useEffect, useState, useTransition } from 'react'
import { deleteProject, saveProject } from '@/app/admin/actions'
import type { ProjectInput } from '@/lib/project-form'
import type { Discipline } from '@/lib/site'
import type { AdminProject, ProjectStatus } from '@/lib/types'
import { ImageManager, type ImageDraft } from './image-manager'
import { MetadataEditor, type MetadataDraft } from './metadata-editor'

type Fields = Omit<ProjectInput, 'metadata' | 'images' | 'technologies'> & { technologies: string }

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

export function ProjectEditor({
  project,
  imageUrls,
  orphanCount,
  disciplines,
}: {
  project: AdminProject
  imageUrls: Record<string, string>
  orphanCount: number
  disciplines: Discipline[]
}) {
  const [fields, setFields] = useState(() => toFields(project))
  const [metadata, setMetadata] = useState<MetadataDraft[]>(() =>
    project.metadata.map((item, index) => ({ ...item, key: index })),
  )
  const [imageDrafts, setImageDrafts] = useState(() => project.images.map(toImageDraft))
  const [dirty, setDirty] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [pending, startTransition] = useTransition()

  // Subir o borrar actualiza la lista del servidor; se conservan los textos sin guardar.
  const images = [
    ...imageDrafts.filter((draft) => project.images.some((image) => image.id === draft.id)),
    ...project.images
      .filter((image) => !imageDrafts.some((draft) => draft.id === image.id))
      .map(toImageDraft),
  ]

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((current) => ({ ...current, [key]: value }))
    setDirty(true)
  }

  function save(status: ProjectStatus) {
    setMessage(null)
    startTransition(async () => {
      try {
        const result = await saveProject(project.id, {
          ...fields,
          status,
          technologies: fields.technologies.split(',').map((item) => item.trim()).filter(Boolean),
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
      <span>{label}{hint && <small>{hint}</small>}</span>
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
      className="editor"
      onSubmit={(event) => {
        event.preventDefault()
        save(fields.status)
      }}
    >
      <div className="title-row">
        <h1>{project.title}</h1>
        <Link href={`/admin/proyectos/${project.id}/vista-previa`} target="_blank">Vista previa</Link>
      </div>

      <section className="stack">
        <h2>Ficha</h2>
        <label className="field">
          Título
          <input value={fields.title} required maxLength={120} onChange={(e) => set('title', e.target.value)} />
        </label>
        <label className="field">
          <span>Dirección<small>Cambiarla rompe los enlaces que ya hayas compartido.</small></span>
          <input
            value={fields.slug}
            required
            maxLength={80}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            title="Minúsculas, números y guiones"
            onChange={(e) => set('slug', e.target.value)}
          />
        </label>
        {text('summary', 'Resumen', 'Aparece en la portada y en buscadores.')}
        {text('problem', 'Problema')}
        {text('role', 'Tu papel')}
        {text('solution', 'Solución')}
        {text('outcome', 'Resultado', 'Opcional. Solo resultados que puedas demostrar.')}
        <label className="field">
          <span>Herramientas y tecnologías<small>Separadas por comas.</small></span>
          <input value={fields.technologies} onChange={(e) => set('technologies', e.target.value)} />
        </label>
        <div className="columns">
          <label className="field">
            Inicio
            <input type="date" value={fields.started_on ?? ''} onChange={(e) => set('started_on', e.target.value || null)} />
          </label>
          <label className="field">
            Fin
            <input type="date" value={fields.ended_on ?? ''} onChange={(e) => set('ended_on', e.target.value || null)} />
          </label>
          <label className="field">
            <span>Posición<small>Los números bajos van primero.</small></span>
            <input
              type="number"
              step={1}
              value={fields.sort_order}
              onChange={(e) => set('sort_order', Math.trunc(e.target.valueAsNumber) || 0)}
            />
          </label>
        </div>
        <label className="field">
          <span>Disciplina<small>Ordena los filtros de la página de proyectos.</small></span>
          <select
            value={disciplines.some(({ id }) => id === fields.discipline) ? fields.discipline! : ''}
            onChange={(e) => set('discipline', e.target.value || null)}
          >
            <option value="">Sin disciplina</option>
            {disciplines.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={fields.is_featured} onChange={(e) => set('is_featured', e.target.checked)} />
          Destacar en la portada
        </label>
      </section>

      <ImageManager
        projectId={project.id}
        images={images}
        urls={imageUrls}
        altRequired={project.status === 'published'}
        orphanCount={orphanCount}
        onChange={(next) => {
          setImageDrafts(next)
          setDirty(true)
        }}
      />

      <MetadataEditor
        items={metadata}
        onChange={(next) => {
          setMetadata(next)
          setDirty(true)
        }}
      />

      <section className="stack">
        <h2>Publicación</h2>
        <label className="check">
          <input
            type="checkbox"
            checked={fields.permission_confirmed}
            onChange={(e) => set('permission_confirmed', e.target.checked)}
          />
          Tengo permiso para mostrar los nombres, imágenes y datos de este proyecto
        </label>
        <button type="button" className="link-button danger" onClick={remove} disabled={pending}>
          Borrar proyecto
        </button>
      </section>

      <div className="save-bar">
        <p role="status" className={message ? (message.ok ? 'ok' : 'danger') : undefined}>
          {pending ? 'Guardando…' : (message?.text ?? (dirty ? 'Hay cambios sin guardar.' : ''))}
        </p>
        {isPublished ? (
          <button type="button" className="button button-quiet" onClick={() => save('draft')} disabled={pending}>
            Retirar del sitio
          </button>
        ) : (
          <button type="button" className="button button-quiet" onClick={() => save('published')} disabled={pending}>
            Guardar y publicar
          </button>
        )}
        <button className="button" disabled={pending}>Guardar</button>
      </div>
    </form>
  )
}
