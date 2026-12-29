import type { Metadata } from 'next'
import { SiteEditor } from '@/components/admin/site-editor'
import { requireAdmin } from '@/lib/auth'
import { publicImageUrl } from '@/lib/content'
import { fetchSite } from '@/lib/content/query'

export const metadata: Metadata = { title: 'Contenido del sitio' }

export default async function SiteContentPage() {
  const { images, ...content } = await fetchSite(await requireAdmin())
  const previews = Object.fromEntries(
    Object.entries(images).map(([slot, { path, ...image }]) => [slot, { ...image, url: publicImageUrl(path) }]),
  )
  return <SiteEditor content={content} images={previews} />
}
