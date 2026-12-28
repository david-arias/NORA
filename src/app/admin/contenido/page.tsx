import type { Metadata } from 'next'
import { SiteEditor } from '@/components/admin/site-editor'
import { requireAdmin } from '@/lib/auth'
import { publicImageUrl } from '@/lib/content'
import { fetchSite } from '@/lib/content/query'

export const metadata: Metadata = { title: 'Contenido del sitio' }

export default async function SiteContentPage() {
  const { photo, ...content } = await fetchSite(await requireAdmin())
  return <SiteEditor content={content} photo={photo && { ...photo, url: publicImageUrl(photo.path) }} />
}
