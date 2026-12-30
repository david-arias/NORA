import type { Metadata } from 'next'
import { MessageInbox } from '@/components/admin/message-inbox'
import { NotifyCard } from '@/components/admin/notify-card'
import { PageTitle } from '@/components/admin/ui'
import { getMessages } from '@/lib/admin-messages'
import { requireAdmin } from '@/lib/auth'
import { fetchSite } from '@/lib/content/query'
import { count, timeAgo } from '@/lib/format'
import { canNotify } from '@/lib/notify'

export const metadata: Metadata = { title: 'Mensajes' }

const fullDate = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Bogota' })

export default async function MessagesPage() {
  const supabase = await requireAdmin()
  const [messages, { email }] = await Promise.all([getMessages(), fetchSite(supabase)])
  const fresh = messages.filter(({ status }) => status === 'new').length
  return (
    <>
      <PageTitle
        title="Mensajes"
        hint={fresh ? `${count(fresh, 'mensaje nuevo', 'mensajes nuevos')} por revisar.` : 'Quien te escribe desde el formulario del sitio.'}
      />
      <MessageInbox
        items={messages.map((item) => ({ ...item, ago: timeAgo(item.created_at), date: fullDate.format(Date.parse(item.created_at)) }))}
      />
      <NotifyCard active={canNotify()} email={email} />
    </>
  )
}
