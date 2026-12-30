import 'server-only'
import { requireAdmin } from './auth'
import type { ContactMessage } from './contact'

type Supabase = Awaited<ReturnType<typeof requireAdmin>>

/** Los 500 más recientes: de sobra para un portafolio, y evita cargar de más. */
export async function getMessages(): Promise<ContactMessage[]> {
  const supabase = await requireAdmin()
  const { data, error } = await supabase
    .from('contact_messages')
    .select('id, reason, topics, name, email, phone, message, status, created_at')
    .order('created_at', { ascending: false })
    .limit(500)
  if (error) throw new Error('No se pudieron leer los mensajes', { cause: error })
  return data as ContactMessage[]
}

/** Para el aviso del menú. Si falla, el panel sigue funcionando sin él. */
export async function countNewMessages(supabase: Supabase): Promise<number> {
  const { count } = await supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'new')
  return count ?? 0
}
