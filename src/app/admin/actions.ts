'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getMedia } from '@/lib/admin-media'
import { requireAdmin } from '@/lib/auth'
import { fetchSite } from '@/lib/content/query'
import { isMessageStatus } from '@/lib/contact'
import { contactEmail } from '@/lib/contact-email'
import { IMAGE_BUCKET, SITE_FOLDER } from '@/lib/env'
import { inspectImage } from '@/lib/images/inspect'
import { inspectVideo } from '@/lib/images/inspect-video'
import { IMAGE_TYPES, isFolderVideoPath, isImageMime, isProjectImagePath, isUuid, rejectReason, rejectVideoReason } from '@/lib/images/rules'
import { isHexColor, LOADER_SAMPLE_COLOR } from '@/lib/loader'
import { notify } from '@/lib/notify'
import { saveErrorMessage, type ProjectInput } from '@/lib/project-form'
import { isImageSlot, isItemSlot, itemNames, parseContent, type BySlot, type ImageSlot, type SiteContent } from '@/lib/site'
import { slugify } from '@/lib/slug'

export type ActionResult = { ok: true } | { ok: false; error: string }

function revalidateSite(...slugs: string[]) {
  revalidatePath('/')
  revalidatePath('/proyectos')
  revalidatePath('/sitemap.xml')
  for (const slug of new Set(slugs)) revalidatePath(`/proyectos/${slug}`)
}

/** El menú, el buscador y los listados del panel muestran datos de todos los proyectos. */
const revalidatePanel = () => revalidatePath('/admin', 'layout')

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
  revalidatePanel()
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
  revalidatePanel()
  return { ok: true }
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const { data: project } = await supabase.from('projects').select('slug').eq('id', id).maybeSingle()
  if (!project) redirect('/admin/proyectos')

  const removed = await removeFiles(supabase, id, () => true)
  if (!removed) return { ok: false, error: 'No se pudieron borrar las imágenes. El proyecto sigue intacto.' }
  const { error } = await supabase.from('projects').delete().eq('id', id)
  if (error) return { ok: false, error: 'No se pudo borrar el proyecto. Vuelve a intentarlo.' }

  revalidateSite(project.slug)
  revalidatePanel()
  redirect('/admin/proyectos')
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

export async function saveSite(input: SiteContent, alts: BySlot<string>): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const parsed = parseContent(input)
  if (!parsed.ok) return parsed

  const { data: images, error: readError } = await supabase.from('site_images').select('slot, alt')
  if (readError) return { ok: false, error: 'No se pudo guardar. Vuelve a intentarlo.' }
  const changes = images
    .map(({ slot, alt }) => ({ slot, before: alt, alt: String(alts[slot as ImageSlot] ?? alt).trim() }))
    .filter(({ alt, before }) => alt !== before)
  if (changes.some(({ slot, alt }) => slot === 'about' && !alt)) {
    return { ok: false, error: 'Describe tu foto: necesita texto alternativo.' }
  }
  if (changes.some(({ alt }) => alt.length > 300 || /\[PENDIENTE/i.test(alt))) {
    return { ok: false, error: 'Revisa las descripciones de las imágenes: hasta 300 caracteres y sin [PENDIENTE].' }
  }

  const results = await Promise.all([
    supabase.from('site_content').update({ content: parsed.content, updated_at: new Date().toISOString() }).eq('id', true),
    ...changes.map(({ slot, alt }) => supabase.from('site_images').update({ alt }).eq('slot', slot)),
  ])
  if (results.some(({ error }) => error)) {
    return { ok: false, error: 'No se pudo guardar. Tus cambios siguen en pantalla; vuelve a intentarlo.' }
  }
  // La imagen de una tarjeta, herramienta o equipo que ya no existe se retira con él.
  const kept = itemNames(parsed.content)
  for (const { slot } of images) {
    if (isItemSlot(slot) && !kept.has(slot)) await removeSiteImage(slot)
  }
  revalidateEverything()
  return { ok: true }
}

export async function setSiteImage(slot: ImageSlot, path: string, altText: string): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const alt = String(altText).trim()
  if (!isImageSlot(slot) || slot === 'loader-video' || !isProjectImagePath(path, SITE_FOLDER) || alt.length > 300) {
    return { ok: false, error: 'Petición no válida.' }
  }
  if (slot === 'about' && !alt) return { ok: false, error: 'Describe tu foto antes de subirla.' }

  const bucket = supabase.storage.from(IMAGE_BUCKET)
  const { data: blob, error: downloadError } = await bucket.download(path)
  if (downloadError) return { ok: false, error: 'La subida no terminó. Vuelve a intentarlo.' }
  const image = await inspectImage(Buffer.from(await blob.arrayBuffer()))
  if (!image || !path.endsWith(`.${IMAGE_TYPES[image.mime]}`)) {
    await bucket.remove([path])
    return { ok: false, error: 'El archivo no es una imagen válida o su extensión no coincide.' }
  }

  const { data: previous } = await supabase.from('site_images').select('path').eq('slot', slot).maybeSingle()
  const { error } = await supabase.from('site_images').upsert({
    slot, path, alt, width: image.width, height: image.height, updated_at: new Date().toISOString(),
  })
  if (error) {
    await bucket.remove([path])
    return { ok: false, error: 'No se pudo guardar la imagen. Vuelve a intentarlo.' }
  }
  // La nueva ya está en uso: se retira la anterior. Si falla, solo queda un archivo sin usar.
  if (previous && previous.path !== path) await bucket.remove([previous.path])
  revalidateEverything()
  return { ok: true }
}

export async function removeSiteImage(slot: ImageSlot): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const { data, error } = await supabase.from('site_images').delete().eq('slot', slot).select('path').maybeSingle()
  if (error) return { ok: false, error: 'No se pudo quitar la imagen. Vuelve a intentarlo.' }
  // Vuelve el video incluido, y con él su color.
  if (slot === 'loader-video') await setLoaderColor(supabase, LOADER_SAMPLE_COLOR)
  revalidateEverything()
  if (!data) return { ok: true }
  const { error: fileError } = await supabase.storage.from(IMAGE_BUCKET).remove([data.path])
  return fileError
    ? { ok: false, error: 'Ya no se muestra, pero el archivo no se pudo borrar.' }
    : { ok: true }
}

/** Cambia solo el color de la transición, sin tocar el resto del contenido. */
async function setLoaderColor(supabase: Supabase, loaderColor: string): Promise<boolean> {
  const { data } = await supabase.from('site_content').select('content').single()
  if (!data) return false
  const { error } = await supabase.from('site_content').update({ content: { ...data.content, loaderColor } }).eq('id', true)
  return !error
}

export async function createLoaderUpload(
  file: { type: string; size: number },
): Promise<{ ok: true; path: string; token: string } | { ok: false; error: string }> {
  const supabase = await requireAdmin()
  const reason = rejectVideoReason(file)
  if (reason) return { ok: false, error: reason }
  const path = `${SITE_FOLDER}/${randomUUID()}.mp4`
  const { data, error } = await supabase.storage.from(IMAGE_BUCKET).createSignedUploadUrl(path)
  if (error) return { ok: false, error: 'No se pudo preparar la subida. Vuelve a intentarlo.' }
  return { ok: true, path, token: data.token }
}

/** Pone el video de la transición junto con el color de su borde. */
export async function setLoaderVideo(path: string, color: string): Promise<ActionResult> {
  const supabase = await requireAdmin()
  if (!isFolderVideoPath(path, SITE_FOLDER) || !isHexColor(color)) return { ok: false, error: 'Petición no válida.' }

  const bucket = supabase.storage.from(IMAGE_BUCKET)
  const { data: blob, error: downloadError } = await bucket.download(path)
  if (downloadError) return { ok: false, error: 'La subida no terminó. Vuelve a intentarlo.' }
  const video = inspectVideo(Buffer.from(await blob.arrayBuffer()))
  if (!video) {
    await bucket.remove([path])
    return { ok: false, error: 'El archivo no es un MP4 con video H.264. Expórtalo con ese códec para que se vea en todos los navegadores.' }
  }

  const { data: previous } = await supabase.from('site_images').select('path').eq('slot', 'loader-video').maybeSingle()
  const { error } = await supabase.from('site_images').upsert({
    slot: 'loader-video', path, alt: '', ...video, updated_at: new Date().toISOString(),
  })
  if (error) {
    await bucket.remove([path])
    return { ok: false, error: 'No se pudo guardar el video. Vuelve a intentarlo.' }
  }
  const colored = await setLoaderColor(supabase, color)
  if (previous && previous.path !== path) await bucket.remove([previous.path])
  revalidateEverything()
  return colored ? { ok: true } : { ok: false, error: 'El video ya está puesto, pero su color de fondo no se guardó. Pulsa «Guardar y publicar».' }
}

/**
 * Borra una imagen desde Media. El uso se comprueba otra vez aquí: si la imagen ha pasado a
 * estar en uso desde que se abrió la página, no se borra sin avisar.
 */
export async function deleteMedia(path: string, confirmedInUse: boolean): Promise<ActionResult> {
  await requireAdmin()
  const item = (await getMedia()).find((file) => file.path === path)
  if (!item) {
    revalidatePath('/admin/media')
    return { ok: true }
  }
  if (item.use && !confirmedInUse) {
    revalidatePath('/admin/media')
    return { ok: false, error: `Esta imagen ahora está en uso (${item.use.label}). No se ha borrado.` }
  }

  let result: ActionResult
  if (item.use?.kind === 'project') result = await deleteImage(item.use.projectId, item.use.imageId)
  else if (item.use?.kind === 'site') result = await removeSiteImage(item.use.slot)
  else {
    const supabase = await requireAdmin()
    const { error } = await supabase.storage.from(IMAGE_BUCKET).remove([path])
    if (!error) await supabase.from('site_images').delete().eq('path', path)
    result = error ? { ok: false, error: 'No se pudo borrar la imagen. Vuelve a intentarlo.' } : { ok: true }
  }
  revalidatePanel()
  return result
}

export async function setMessageStatus(id: string, status: string): Promise<ActionResult> {
  const supabase = await requireAdmin()
  if (!isUuid(id) || !isMessageStatus(status)) return { ok: false, error: 'Petición no válida.' }
  const { data, error } = await supabase.from('contact_messages').update({ status }).eq('id', id).select('id')
  if (error) return { ok: false, error: 'No se pudo cambiar el estado. Vuelve a intentarlo.' }
  revalidatePanel()
  return data.length ? { ok: true } : { ok: false, error: 'Ese mensaje ya no existe.' }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  const supabase = await requireAdmin()
  if (!isUuid(id)) return { ok: false, error: 'Petición no válida.' }
  const { error } = await supabase.from('contact_messages').delete().eq('id', id)
  if (error) return { ok: false, error: 'No se pudo borrar. Vuelve a intentarlo.' }
  revalidatePanel()
  return { ok: true }
}

/** Manda un aviso de prueba al correo de contacto guardado. */
export async function testNotification(): Promise<ActionResult> {
  const supabase = await requireAdmin()
  const { email, name, reasons } = await fetchSite(supabase)
  if (!email) return { ok: false, error: 'Guarda antes tu correo de contacto.' }
  const problem = await notify({
    to: email,
    subject: 'Prueba de avisos de NORA',
    ...contactEmail({
      reason: reasons[0],
      topics: ['Tema de ejemplo'],
      name: 'Persona de ejemplo',
      mail: email,
      phone: '',
      message: 'Los avisos funcionan. Recibirás un correo como este cada vez que alguien envíe el formulario.',
    }, name),
  })
  return problem ? { ok: false, error: problem } : { ok: true }
}
