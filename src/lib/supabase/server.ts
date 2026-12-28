import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { supabaseEnv } from '../env'

/** Cliente con la sesión de quien navega. RLS se aplica con su identidad. */
export async function createSessionClient() {
  const env = supabaseEnv()
  if (!env) redirect('/login?error=config')
  const cookieStore = await cookies()

  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Un Server Component no puede escribir cookies; lo hace proxy.ts.
        }
      },
    },
  })
}
