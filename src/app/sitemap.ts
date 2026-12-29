import type { MetadataRoute } from 'next'
import { getContent } from '@/lib/content'
import { siteUrl } from '@/lib/env'
import { hasContact } from '@/lib/site'


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects, site } = await getContent()
  const url = (path: string) => new URL(path, siteUrl()).href
  return [
    { url: url('/') },
    { url: url('/proyectos') },
    ...(hasContact(site) ? [{ url: url('/contacto') }] : []),
    ...projects.filter((project) => !project.is_sample).map(({ slug, updated_at }) => ({ url: url(`/proyectos/${slug}`), lastModified: updated_at })),
  ]
}
