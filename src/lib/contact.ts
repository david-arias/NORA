import { isEmail, type SiteContent } from './site'

export type ContactAnswers = { reason: string; topics: string[]; name: string; mail: string; phone: string; message: string }

/** Los mismos límites que la tabla contact_messages: si cambia uno, cambiar ambos. */
export const CONTACT_LIMITS = { name: 100, mail: 200, phone: 30, message: 2000 } as const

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
  phone: string
  message: string
  status: MessageStatus
  created_at: string
}

export const contactMessage = ({ reason, topics, name, mail, phone, message }: ContactAnswers) =>
  [
    `Motivo: ${reason}\nTiene que ver con: ${topics.join(', ')}`,
    message.trim(),
    [name, mail, phone].map((item) => item.trim()).filter(Boolean).join('\n'),
  ].filter(Boolean).join('\n\n')

const digits = (phone: string) => phone.replace(/\D/g, '')

/** Con código de país: sin él no se puede abrir WhatsApp ni saber a dónde llamar. */
export const isPhone = (value: string) =>
  /^\+\d[\d ().-]*$/.test(value) && value.length <= CONTACT_LIMITS.phone && digits(value).length >= 7 && digits(value).length <= 15
export const callLink = (phone: string) => `tel:+${digits(phone)}`
export const whatsappLink = (phone: string) => `https://wa.me/${digits(phone)}`
export const replyLink = (mail: string, reason: string) => `mailto:${mail}?subject=${encodeURIComponent(`Re: ${reason}`)}`

export function personError({ name, mail, phone }: Pick<ContactAnswers, 'name' | 'mail' | 'phone'>) {
  if (!name.trim()) return { field: 'name' as const, text: 'Escribe tu nombre.' }
  if (!isEmail(mail.trim())) return { field: 'mail' as const, text: 'Revisa tu correo: le falta algo.' }
  if (phone.trim() && !isPhone(phone.trim())) {
    return { field: 'phone' as const, text: 'Revisa el teléfono: empieza por el código de tu país, por ejemplo +57.' }
  }
  return null
}

/** Comprueba lo que llega al servidor: puede no venir de nuestro formulario. */
export function readAnswers(raw: unknown): ContactAnswers | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { reason, topics, name, mail, phone, message } = raw as Record<string, unknown>
  const fits = (value: unknown, max: number, required = true): value is string =>
    typeof value === 'string' && value.trim().length <= max && (!required || value.trim() !== '')
  if (!fits(reason, 60) || !fits(name, CONTACT_LIMITS.name) || !fits(mail, CONTACT_LIMITS.mail)) return null
  if (!fits(message, CONTACT_LIMITS.message, false) || !fits(phone, CONTACT_LIMITS.phone, false)) return null
  if (!Array.isArray(topics) || topics.length > 12 || !topics.every((topic) => fits(topic, 60))) return null
  // Un salto de línea en el nombre no aporta nada y podría colarse en el asunto del aviso.
  const answers = { reason: reason.trim(), topics, name: name.replace(/\p{Cc}+/gu, ' ').trim(), mail: mail.trim(), phone: phone.trim(), message: message.trim() }
  return personError(answers) ? null : answers
}

export const mailLink = (site: Pick<SiteContent, 'email' | 'mailSubject'>, answers: ContactAnswers) =>
  `mailto:${site.email}?subject=${encodeURIComponent(site.mailSubject)}&body=${encodeURIComponent(contactMessage(answers))}`
