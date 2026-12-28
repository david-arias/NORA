import 'server-only'
import { cache } from 'react'
import snapshot from '../../../fallback/content.json'
import { IMAGE_BUCKET, isSnapshotOnly, supabaseEnv } from '../env'
import { createPublicClient } from '../supabase/public'
import type { Project } from '../types'
import { readContent, type Site } from '../site'
import { fetchPublished, fetchSite } from './query'

const isBuild = process.env.NEXT_PHASE === 'phase-production-build'

export type Content = { projects: Project[]; site: Site; imageUrl: (path: string) => string }

const fromSnapshot = (): Content => ({
  projects: snapshot.projects as Project[],
  site: { photo: null, ...(snapshot.site as Partial<Site> | null), ...readContent(snapshot.site) },
  imageUrl: (path) => `/fallback/${path}`,
})

export const publicImageUrl = (path: string) =>
  `${supabaseEnv()?.url}/storage/v1/object/public/${IMAGE_BUCKET}/${path}`

/**
 * Lee lo publicado. Si Supabase falla durante el build, usa la copia de contingencia.
 * Si falla después, lanza el error a propósito: así Next.js conserva la última página
 * correcta en lugar de sustituirla por una copia más antigua.
 */
export const getContent = cache(async (): Promise<Content> => {
  if (isSnapshotOnly()) return fromSnapshot()
  try {
    const client = createPublicClient(supabaseEnv()!)
    const [projects, site] = await Promise.all([fetchPublished(client), fetchSite(client)])
    return { projects, site, imageUrl: publicImageUrl }
  } catch (error) {
    if (!isBuild) throw error
    console.warn('Build con la copia de contingencia:', error)
    return fromSnapshot()
  }
})
