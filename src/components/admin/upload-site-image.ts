import { createUpload, setSiteImage, type ActionResult } from '@/app/admin/actions'
import { IMAGE_BUCKET, SITE_FOLDER, supabaseEnv } from '@/lib/env'
import { rejectReason } from '@/lib/images/rules'
import type { ImageSlot } from '@/lib/site'
import { createPublicClient } from '@/lib/supabase/public'

/** Sube el archivo desde el navegador y lo coloca en un hueco del sitio. */
export async function uploadSiteImage(slot: ImageSlot, file: File, alt: string): Promise<ActionResult> {
  const reason = rejectReason(file)
  if (reason) return { ok: false, error: reason }
  const target = await createUpload(SITE_FOLDER, { type: file.type, size: file.size })
  if (!target.ok) return target
  const { error } = await createPublicClient(supabaseEnv()!)
    .storage.from(IMAGE_BUCKET)
    .uploadToSignedUrl(target.path, target.token, file, { contentType: file.type, cacheControl: '31536000' })
  if (error) return { ok: false, error: 'La subida falló. Vuelve a intentarlo.' }
  return setSiteImage(slot, target.path, alt)
}
