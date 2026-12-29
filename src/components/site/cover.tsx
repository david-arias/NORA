import Image from 'next/image'
import { samplePlates } from '@/lib/plates'
import type { ProjectCard } from '@/lib/project-card'
import { D_PATH, mosaic } from '@/lib/shapes'
import { PlateArt } from './plate'

/** Portada de un proyecto. Sin imagen, una lámina si es de ejemplo o una composición propia si no lo es. */
export function Cover({ project, sizes, className = '' }: {
  project: Pick<ProjectCard, 'slug' | 'discipline' | 'cover' | 'sample'>
  sizes: string
  className?: string
}) {
  if (project.cover) return <Image src={project.cover} alt="" fill sizes={sizes} draggable={false} className={`object-cover ${className}`} />
  if (project.sample) return <PlateArt plate={samplePlates(project)[0]} className={`absolute inset-0 size-full ${className}`} />
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={`absolute inset-0 size-full bg-yale-blue-400 ${className}`}>
      {mosaic(project.slug, 4, 3).map(({ x, y, turn, fill }) => (
        <path key={`${x}-${y}`} d={D_PATH} className={fill} transform={`translate(${x} ${y}) rotate(${turn} 50 50)`} />
      ))}
    </svg>
  )
}
