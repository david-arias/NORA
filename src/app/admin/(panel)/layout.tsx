import { PanelShell } from '@/components/admin/shell'
import type { SearchProject } from '@/components/admin/search'
import { requireAdmin } from '@/lib/auth'
import { fetchSite } from '@/lib/content/query'

// Cada página y cada acción repiten requireAdmin(): un layout no vuelve a ejecutarse al navegar.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await requireAdmin()
  const [{ data: claims }, { data: projects }, { name }] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.from('projects').select('id, title, status').order('title'),
    fetchSite(supabase),
  ])
  return (
    <PanelShell name={name} email={claims?.claims.email ?? ''} projects={(projects ?? []) as SearchProject[]}>
      {children}
    </PanelShell>
  )
}
