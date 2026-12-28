import 'server-only'
import { redirect } from 'next/navigation'
import { createSessionClient } from './supabase/server'

/**
 * Barrera del panel: sesión válida, segundo factor superado y cuenta autorizada.
 * Debe llamarse en cada página y en cada acción de /admin.
 */
export async function requireAdmin() {
  const supabase = await createSessionClient()
  const { data } = await supabase.auth.getClaims()
  if (!data) redirect('/login')
  if (data.claims.aal !== 'aal2') redirect('/login/mfa')

  const { data: isAdmin, error } = await supabase.rpc('is_admin')
  if (error) throw new Error('No se pudo comprobar la autorización', { cause: error })
  if (!isAdmin) redirect('/login?error=forbidden')
  return supabase
}
