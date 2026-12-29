// Genera la copia de contingencia con lo publicado. Uso: npm run snapshot
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { createClient } from '@supabase/supabase-js'
import { fetchPublished, fetchSite } from '../src/lib/content/query.ts'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
if (!url || !key) throw new Error('Faltan las variables de Supabase en .env.local')

const root = join(import.meta.dirname, '..')
const imagesDir = join(root, 'public', 'fallback')
const client = createClient(url, key, { auth: { persistSession: false } })

// Se descarga todo antes de tocar la copia anterior: si algo falla, sigue intacta.
const [projects, site] = await Promise.all([fetchPublished(client), fetchSite(client)])
const paths = projects.flatMap((project) => project.images.map((image) => image.storage_path))
for (const image of Object.values(site.images)) paths.push(image.path)
const files = await Promise.all(
  paths.map(async (path) => {
    const { data } = client.storage.from('project-images').getPublicUrl(path)
    const response = await fetch(data.publicUrl)
    if (!response.ok) throw new Error(`No se pudo descargar ${path}`)
    return { path, bytes: Buffer.from(await response.arrayBuffer()) }
  }),
)

await rm(imagesDir, { recursive: true, force: true })
await mkdir(imagesDir, { recursive: true })
await writeFile(join(imagesDir, '.gitkeep'), '')
for (const { path, bytes } of files) {
  await mkdir(dirname(join(imagesDir, path)), { recursive: true })
  await writeFile(join(imagesDir, path), bytes)
}
const content = { generatedAt: new Date().toISOString(), site, projects }
await writeFile(join(root, 'fallback', 'content.json'), `${JSON.stringify(content, null, 2)}\n`)
console.log(`Copia lista: ${projects.length} proyectos y ${files.length} imágenes.`)
