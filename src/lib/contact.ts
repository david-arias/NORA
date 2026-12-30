import { isEmail, type SiteContent } from './site'

export type ContactAnswers = { reason: string; topics: string[]; name: string; mail: string; message: string }

/** Los mismos límites que la tabla contact_messages: si cambia uno, cambiar ambos. */
export const CONTACT_LIMITS = { name: 100, mail: 200, message: 2000 } as const

export const MESSAGE_STATUS = {
  new: { label: 'Nuevo', plural: 'Nuevos' },
  pending: { label: 'Pendiente de contacto', plural: 'Pendientes' },
  contacted: { label: 'Contactado', plural: 'Contactados' },
  archived: { label: 'Archivado', plural: 'Archivados' },
} as const
export type MessageStatus = keyof typeof MESSAGE_STATUS
export const isMessageStatus = (value: unknown): value is MessageStatus =>
  typeof value === 'string' && Object.hasOwn(MESSAGE_STATUS, value)

export type ContactMessage = {
  id: string
  reason: string
  topics: string[]
  name: string
  email: string
  message: string
  status: MessageStatus
  created_at: string
}

export const contactMessage = ({ reason, topics, name, mail, message }: ContactAnswers) =>
  [
    `Motivo: ${reason}\nTiene que ver con: ${topics.join(', ')}`,
    message.trim(),
    `${name.trim()}\n${mail.trim()}`,
  ].filter(Boolean).join('\n\n')

export function personError({ name, mail }: Pick<ContactAnswers, 'name' | 'mail'>) {
  if (!name.trim()) return { field: 'name' as const, text: 'Escribe tu nombre.' }
  if (!isEmail(mail.trim())) return { field: 'mail' as const, text: 'Revisa tu correo: le falta algo.' }
  return null
}

/** Comprueba lo que llega al servidor: puede no venir de nuestro formulario. */
export function readAnswers(raw: unknown): ContactAnswers | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { reason, topics, name, mail, message } = raw as Record<string, unknown>
  const fits = (value: unknown, max: number, required = true): value is string =>
    typeof value === 'string' && value.trim().length <= max && (!required || value.trim() !== '')
  if (!fits(reason, 60) || !fits(name, CONTACT_LIMITS.name) || !fits(mail, CONTACT_LIMITS.mail)) return null
  if (!fits(message, CONTACT_LIMITS.message, false)) return null
  if (!Array.isArray(topics) || topics.length > 12 || !topics.every((topic) => fits(topic, 60))) return null
  // Un salto de línea en el nombre no aporta nada y podría colarse en el asunto del aviso.
  const answers = { reason: reason.trim(), topics, name: name.replace(/\p{Cc}+/gu, ' ').trim(), mail: mail.trim(), message: message.trim() }
  return personError(answers) ? null : answers
}

export const mailLink = (site: Pick<SiteContent, 'email' | 'mailSubject'>, answers: ContactAnswers) =>
  `mailto:${site.email}?subject=${encodeURIComponent(site.mailSubject)}&body=${encodeURIComponent(contactMessage(answers))}`
