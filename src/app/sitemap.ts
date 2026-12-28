import type { MetadataRoute } from 'next'
import { getContent } from '@/lib/content'
import { siteUrl } from '@/lib/env'


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getContent()
  const url = (path: string) => new URL(path, siteUrl()).href
  return [
    { url: url('/') },
    { url: url('/proyectos') },
    ...projects.map(({ slug, updated_at }) => ({ url: url(`/proyectos/${slug}`), lastModified: updated_at })),
  ]
}
