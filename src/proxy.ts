import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { supabaseEnv } from '@/lib/env'

// Solo renueva la sesión. La autorización se comprueba en requireAdmin() y en RLS.
export async function proxy(request: NextRequest) {
  const env = supabaseEnv()
  let response = NextResponse.next({ request })
  if (!env) return response

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        )
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value))
      },
    },
  })
  await supabase.auth.getClaims()
  return response
}

export const config = { matcher: ['/admin/:path*', '/login/:path*'] }
