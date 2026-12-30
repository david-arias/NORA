import type { Metadata } from 'next'
import { MediaLibrary } from '@/components/admin/media-library'
import { StorageMeter } from '@/components/admin/storage-meter'
import { PageTitle } from '@/components/admin/ui'
import { getMedia } from '@/lib/admin-media'
import { publicImageUrl } from '@/lib/content'
import { count, fileSize, timeAgo } from '@/lib/format'

export const metadata: Metadata = { title: 'Media' }

export default async function MediaPage() {
  const media = await getMedia()
  return (
    <>
      <PageTitle
        title="Media"
        hint={media.length ? `${count(media.length, 'archivo subido', 'archivos subidos')} entre proyectos y sitio.` : 'Las imágenes que subas aparecerán aquí.'}
      />
      <StorageMeter items={media} />
      <MediaLibrary
        items={media.map((item) => ({ ...item, url: publicImageUrl(item.path), size: fileSize(item.bytes), added: timeAgo(item.createdAt) }))}
      />
    </>
  )
}
