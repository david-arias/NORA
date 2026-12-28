'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth'
import { IMAGE_BUCKET, SITE_FOLDER } from '@/lib/env'
import { inspectImage } from '@/lib/images/inspect'
import { IMAGE_TYPES, isImageMime, isProjectImagePath, isUuid, rejectReason } from '@/lib/images/rules'
import { saveErrorMessage, type ProjectInput } from '@/lib/project-form'
import { parseContent, type SiteContent } from '@/lib/site'
import { slugify } from '@/lib/slug'

export type ActionResult = { ok: true } | { ok: false; error: string }

function revalidateSite(...slugs: string[]) {
  revalidatePath('/')
  revalidatePath('/proyectos')
  revalidatePath('/sitemap.xml')
  for (const slug of new Set(slugs)) revalidatePath(`/proyectos/${slug}`)
}

export async function createProject(
  _: { error: string } | null,
  form: FormData,
): Promise<{ error: string }> {
  const supabase = await requireAdmin()
  const title = String(form.get('title') ?? '').trim()
  const slug = slugify(title)
  if (!slug) return { error: 'Escribe un título con al menos una letra o un número.' }

  const { data, error } = await supabase.from('projects').insert({ title, slug }).select('id').single()
  if (error) return { error: saveErrorMessage(error) }
  redirect(`/admin/proyectos/${data.id}`)
}

export async function saveProject(id: string, input: ProjectInput): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const { data: before } = await supabase.from('projects').select('slug').eq('id', id).maybeSingle()
  if (!before) return { ok: false, error: 'El proyecto ya no existe.' }

  const { metadata, images, ...project } = input
  const { error } = await supabase.rpc('save_project', {
    p_id: id,
    p_project: project,
    p_metadata: metadata,
    p_images: images,
  })
  if (error) return { ok: false, error: saveErrorMessage(error) }

  revalidateSite(before.slug, input.slug)
  revalidatePath(`/admin/proyectos/${id}`)
  return { ok: true }
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const { data: project } = await supabase.from('projects').select('slug').eq('id', id).maybeSingle()
  if (!project) redirect('/admin')

  const removed = await removeFiles(supabase, id, () => true)
  if (!removed) return { ok: false, error: 'No se pudieron borrar las imágenes. El proyecto sigue intacto.' }
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) return { ok: false, error: 'No se pudo borrar el proyecto. Vuelve a intentarlo.' }

  revalidateSite(project.slug)
  redirect('/admin')
}

type Supabase = Awaited<ReturnType<typeof requireAdmin>>

/** Archivos del proyecto en Storage, tengan o no registro en la base de datos. */
async function listFiles(supabase: Supabase, projectId: string) {
  const { data, error } = await supabase.storage.from(IMAGE_BUCKET).list(projectId, { limit: 1000 })
  if (error) throw new Error('No se pudieron listar los archivos', { cause: error })
  return data.map((file) => ({ path: `${projectId}/${file.name}`, createdAt: file.created_at }))
}

async function removeFiles(
  supabase: Supabase,
  projectId: string,
  filter: (file: { path: string; createdAt: string | null }) => boolean,
): Promise<boolean> {
  const paths = (await listFiles(supabase, projectId)).filter(filter).map((file) => file.path)
  if (paths.length === 0) return true
  const { error } = await supabase.storage.from(IMAGE_BUCKET).remove(paths)
  return !error
}

export async function createUpload(
  projectId: string,
  file: { type: string; size: number },
): Promise<{ ok: true; path: string; token: string } | { ok: false; error: string }> {
  const supabase = await requireAdmin()
  const reason = rejectReason(file)
  if (reason) return { ok: false, error: reason }
  if (!isUuid(projectId) || !isImageMime(file.type)) return { ok: false, error: 'Petición no válida.' }

  const path = `${projectId}/${randomUUID()}.${IMAGE_TYPES[file.type]}`
  const { data, error } = await supabase.storage.from(IMAGE_BUCKET).createSignedUploadUrl(path)
  if (error) return { ok: false, error: 'No se pudo preparar la subida. Vuelve a intentarlo.' }
  return { ok: true, path, token: data.token }
}

export async function registerImage(
  projectId: string,
  path: string,
  altText: string,
): Promise<ActionResult> {
  const supabase = await requireAdmin()
  if (!isProjectImagePath(path, projectId)) return { ok: false, error: 'Petición no válida.' }

  const bucket = supabase.storage.from(IMAGE_BUCKET)
  const { data: blob, error: downloadError } = await bucket.download(path)
  if (downloadError) return { ok: false, error: 'La subida no terminó. Vuelve a intentarlo.' }

  const bytes = Buffer.from(await blob.arrayBuffer())
  const image = await inspectImage(bytes)
  if (!image || !path.endsWith(`.${IMAGE_TYPES[image.mime]}`)) {
    await bucket.remove([path])
    return { ok: false, error: 'El archivo no es una imagen válida o su extensión no coincide.' }
  }

  const { data: last } = await supabase
    .from('project_images')
    .select('sort_order')
    .eq('project_id', projectId)
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle()
  const { data: row, error } = await supabase
    .from('project_images')
    .insert({
      project_id: projectId,
      storage_path: path,
      alt_text: altText.trim() || null,
      mime_type: image.mime,
      width: image.width,
      height: image.height,
      byte_size: bytes.byteLength,
      sort_order: (last?.sort_order ?? 0) + 1,
    })
    .select('project:projects (slug)')
    .single()
  if (error) {
    await bucket.remove([path])
    return { ok: false, error: saveErrorMessage(error) }
  }
  revalidateSite((row.project as unknown as { slug: string }).slug)
  revalidatePath(`/admin/proyectos/${projectId}`)
  return { ok: true }
}

export async function deleteImage(projectId: string, imageId: string): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const { data: image } = await supabase
    .from('project_images')
    .select('storage_path, project:projects (slug)')
    .eq('id', imageId)
    .eq('project_id', projectId)
    .maybeSingle()
  if (!image) return { ok: true }

  const { error: fileError } = await supabase.storage.from(IMAGE_BUCKET).remove([image.storage_path])
  if (fileError) return { ok: false, error: 'No se pudo borrar la imagen. Vuelve a intentarlo.' }
  const { error } = await supabase.from('project_images').delete().eq('id', imageId)
  if (error) return { ok: false, error: 'El archivo se borró, pero su registro no. Vuelve a borrarla.' }

  revalidateSite((image.project as unknown as { slug: string }).slug)
  revalidatePath(`/admin/proyectos/${projectId}`)
  return { ok: true }
}

/** Borra archivos que se subieron pero nunca se registraron. Respeta las subidas recientes. */
export async function cleanOrphans(projectId: string): Promise<ActionResult> {
  const supabase = await requireAdmin()
  if (!isUuid(projectId)) return { ok: false, error: 'Petición no válida.' }
  const { data: rows, error } = await supabase
    .from('project_images')
    .select('storage_path')
    .eq('project_id', projectId)
  if (error) return { ok: false, error: 'No se pudo comprobar. No se ha borrado nada.' }

  const known = new Set(rows.map((row) => row.storage_path))
  const hourAgo = Date.now() - 60 * 60 * 1000
  const ok = await removeFiles(
    supabase,
    projectId,
    ({ path, createdAt }) => !known.has(path) && createdAt !== null && Date.parse(createdAt) < hourAgo,
  )
  revalidatePath(`/admin/proyectos/${projectId}`)
  return ok ? { ok: true } : { ok: false, error: 'No se pudieron borrar. Vuelve a intentarlo.' }
}

/** Los textos generales aparecen en todas las páginas: cabecera, menú y metadatos. */
function revalidateEverything() {
  revalidatePath('/', 'layout')
}

export async function saveSite(input: SiteContent, photoAlt: string): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const parsed = parseContent(input)
  if (!parsed.ok) return parsed

  const { data: current } = await supabase.from('site_content').select('photo_path').single()
  if (!current) return { ok: false, error: 'No se pudo guardar. Vuelve a intentarlo.' }
  const alt = String(photoAlt).trim()
  if (current.photo_path && !alt) return { ok: false, error: 'Describe tu foto: necesita texto alternativo.' }

  const { error } = await supabase
    .from('site_content')
    .update({
      content: parsed.content,
      photo_alt: current.photo_path ? alt : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', true)
  if (error) return { ok: false, error: 'No se pudo guardar. Tus cambios siguen en pantalla; vuelve a intentarlo.' }
  revalidateEverything()
  return { ok: true }
}

export async function setSitePhoto(path: string, altText: string): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const alt = String(altText).trim()
  if (!isProjectImagePath(path, SITE_FOLDER) || alt.length > 300) return { ok: false, error: 'Petición no válida.' }
  if (!alt) return { ok: false, error: 'Describe tu foto antes de subirla.' }

  const bucket = supabase.storage.from(IMAGE_BUCKET)
  const { data: blob, error: downloadError } = await bucket.download(path)
  if (downloadError) return { ok: false, error: 'La subida no terminó. Vuelve a intentarlo.' }
  const image = await inspectImage(Buffer.from(await blob.arrayBuffer()))
  if (!image || !path.endsWith(`.${IMAGE_TYPES[image.mime]}`)) {
    await bucket.remove([path])
    return { ok: false, error: 'El archivo no es una imagen válida o su extensión no coincide.' }
  }

  const { error } = await supabase
    .from('site_content')
    .update({ photo_path: path, photo_alt: alt, photo_width: image.width, photo_height: image.height })
    .eq('id', true)
  if (error) {
    await bucket.remove([path])
    return { ok: false, error: 'No se pudo guardar la foto. Vuelve a intentarlo.' }
  }
  // La nueva ya está en uso: se retira la anterior. Si falla, solo queda un archivo sin usar.
  await removeFiles(supabase, SITE_FOLDER, (file) => file.path !== path).catch(() => false)
  revalidateEverything()
  return { ok: true }
}

export async function removeSitePhoto(): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const { error } = await supabase
    .from('site_content')
    .update({ photo_path: null, photo_alt: null, photo_width: null, photo_height: null })
    .eq('id', true)
  if (error) return { ok: false, error: 'No se pudo quitar la foto. Vuelve a intentarlo.' }
  revalidateEverything()
  const removed = await removeFiles(supabase, SITE_FOLDER, () => true).catch(() => false)
  return removed ? { ok: true } : { ok: false, error: 'La foto ya no se muestra, pero el archivo no se pudo borrar.' }
}
