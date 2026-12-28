import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/** Cliente sin sesión: lee siempre como visitante, aunque Devius haya entrado al panel. */
export function createPublicClient(env: { url: string; key: string }): SupabaseClient {
  return createClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
