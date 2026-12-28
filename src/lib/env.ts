export const IMAGE_BUCKET = 'project-images'
/** Carpeta del bucket para la foto del sitio. No corresponde a ningún proyecto. */
export const SITE_FOLDER = '00000000-0000-4000-8000-000000000000'

/** Devuelve null si Supabase todavía no está configurado. */
export function supabaseEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  return url && key ? { url, key } : null
}

export function isSnapshotOnly(): boolean {
  return (
    process.env.CONTENT_SOURCE === 'snapshot' ||
    supabaseEnv() === null
  )
}

export function siteUrl(): URL {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
  return new URL(host ? `https://${host}` : 'http://localhost:3000')
}
