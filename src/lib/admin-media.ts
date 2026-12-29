import 'server-only'
import { requireAdmin } from './auth'
import { IMAGE_BUCKET } from './env'
import { matchUses, type MediaItem, type ProjectImageRow } from './media'
import { itemNames, readContent, type ImageSlot } from './site'

/** Todos los archivos subidos, los más recientes primero, con el lugar donde se usan. */
export async function getMedia(): Promise<MediaItem[]> {
  const supabase = await requireAdmin()
  const bucket = supabase.storage.from(IMAGE_BUCKET)
  const [root, projectImages, siteImages, content] = await Promise.all([
    bucket.list('', { limit: 1000 }),
    supabase.from('project_images').select('id, storage_path, is_cover, project:projects (id, title, status)'),
    supabase.from('site_images').select('slot, path'),
    supabase.from('site_content').select('content').single(),
  ])
  // Si falla una consulta no se sigue: una imagen en uso podría aparecer como sin usar.
  const failed = root.error ?? projectImages.error ?? siteImages.error ?? content.error
  if (failed) throw new Error('No se pudieron cargar las imágenes', { cause: failed })

  const folders = await Promise.all(root.data!.map(async ({ name }) => {
    const { data, error } = await bucket.list(name, { limit: 1000 })
    if (error) throw new Error('No se pudieron listar los archivos', { cause: error })
    return data.map((file) => ({
      path: `${name}/${file.name}`,
      bytes: Number(file.metadata?.size ?? 0),
      createdAt: file.created_at ?? '',
    }))
  }))
  return matchUses(
    folders.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    projectImages.data as unknown as ProjectImageRow[],
    siteImages.data as { slot: ImageSlot; path: string }[],
    itemNames(readContent(content.data!.content)),
  )
}
