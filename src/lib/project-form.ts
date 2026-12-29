import type { AdminMetadata, GalleryStyle, Highlight, ProjectStatus } from './types'

export type ProjectInput = {
  slug: string
  title: string
  summary: string
  problem: string
  role: string
  solution: string
  outcome: string
  technologies: string[]
  discipline: string | null
  tagline: string
  highlights: Highlight[]
  gallery_style: GalleryStyle
  is_sample: boolean
  started_on: string | null
  ended_on: string | null
  is_featured: boolean
  sort_order: number
  permission_confirmed: boolean
  status: ProjectStatus
  metadata: Omit<AdminMetadata, 'sort_order'>[]
  images: { id: string; alt_text: string; caption: string; is_cover: boolean }[]
}

/** Traduce los errores de Postgres a un aviso que ayude a corregirlos. */
export function saveErrorMessage(error: { code?: string; message: string }): string {
  if (error.code === '23505') {
    return error.message.includes('slug')
      ? 'Ya existe un proyecto con esa dirección. Elige otra.'
      : 'Hay dos datos extra con la misma etiqueta.'
  }
  if (error.code === '23514') {
    // Los mensajes propios de la migración ya están escritos para quien usa el panel.
    if (/^(No se puede publicar|El proyecto está publicado)/.test(error.message)) return error.message
    if (error.message.includes('slug')) {
      return 'La dirección solo admite minúsculas, números y guiones.'
    }
    if (error.message.includes('project_metadata')) {
      return 'Revisa los datos extra: todos necesitan etiqueta y valor, y los enlaces deben empezar por https://'
    }
    if (error.message.includes('projects_title')) return 'El título es obligatorio, con 120 caracteres como máximo.'
    if (error.message.includes('highlights')) return 'Las claves pueden ser 8 como máximo, con textos breves.'
    return 'Revisa las fechas y la longitud de los textos.'
  }
  return 'No se pudo guardar. Tus cambios siguen en pantalla; vuelve a intentarlo.'
}
