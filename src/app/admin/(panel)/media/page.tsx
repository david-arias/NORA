import type { Metadata } from 'next'
import { MediaLibrary } from '@/components/admin/media-library'
import { PageTitle } from '@/components/admin/ui'
import { getMedia } from '@/lib/admin-media'
import { publicImageUrl } from '@/lib/content'
import { count, fileSize, timeAgo } from '@/lib/format'

export const metadata: Metadata = { title: 'Media' }

export default async function MediaPage() {
  const media = await getMedia()
  const bytes = media.reduce((total, item) => total + item.bytes, 0)
  return (
    <>
      <PageTitle
        title="Media"
        hint={media.length ? `${count(media.length, 'imagen subida', 'imágenes subidas')}, ${fileSize(bytes)} en total.` : 'Las imágenes que subas aparecerán aquí.'}
      />
      <MediaLibrary
        items={media.map((item) => ({ ...item, url: publicImageUrl(item.path), size: fileSize(item.bytes), added: timeAgo(item.createdAt) }))}
      />
    </>
  )
}
