export type ProjectStatus = 'draft' | 'published' | 'archived'

export type ProjectImage = {
  id: string
  storage_path: string
  alt_text: string | null
  caption: string | null
  width: number
  height: number
  is_cover: boolean
  sort_order: number
}

export type ProjectMetadata = {
  label: string
  value: string
  kind: 'text' | 'link'
  sort_order: number
}

/** Una clave de la solución, en una tarjeta de la ficha. */
export type Highlight = { title: string; text: string }
export type GalleryStyle = 'carousel' | 'mosaic'

export type Project = {
  id: string
  slug: string
  title: string
  summary: string | null
  problem: string | null
  role: string | null
  solution: string | null
  outcome: string | null
  technologies: string[]
  discipline: string | null
  tagline: string | null
  highlights: Highlight[]
  gallery_style: GalleryStyle
  is_sample: boolean
  started_on: string | null
  ended_on: string | null
  is_featured: boolean
  sort_order: number
  published_at: string | null
  updated_at: string
  metadata: ProjectMetadata[]
  images: ProjectImage[]
}

export type AdminMetadata = ProjectMetadata & { is_public: boolean }

export type AdminProject = Omit<Project, 'metadata'> & {
  status: ProjectStatus
  permission_confirmed: boolean
  metadata: AdminMetadata[]
}
