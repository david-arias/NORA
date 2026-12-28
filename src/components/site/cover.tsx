import Image from 'next/image'
import { coverOf } from '@/lib/images/layout'
import { D_PATH, mosaic } from '@/lib/shapes'
import type { Project } from '@/lib/types'

/** Portada de un proyecto. Sin imagen, una composición propia creada a partir de su dirección. */
export function Cover({
  project,
  src,
  sizes,
  className,
}: {
  project: Pick<Project, 'slug'>
  src: string | null
  sizes: string
  className: string
}) {
  if (src) return <Image src={src} alt="" fill sizes={sizes} className={`object-cover ${className}`} />
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`absolute inset-0 size-full bg-yale-blue-400 ${className}`}>
      {mosaic(project.slug, 4, 3).map(({ x, y, turn, fill }) => (
        <path key={`${x}-${y}`} d={D_PATH} className={fill} transform={`translate(${x} ${y}) rotate(${turn} 50 50)`} />
      ))}
    </svg>
  )
}

export type ProjectCard = Pick<Project, 'id' | 'slug' | 'title' | 'summary' | 'discipline'> & {
  cover: string | null
}

export function toCard(project: Project, imageUrl: (path: string) => string): ProjectCard {
  const { id, slug, title, summary, discipline, images } = project
  const cover = coverOf(images)
  return { id, slug, title, summary, discipline, cover: cover ? imageUrl(cover.storage_path) : null }
}
