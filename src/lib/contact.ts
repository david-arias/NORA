import { isEmail, type SiteContent } from './site'

export type ContactAnswers = { reason: string; topics: string[]; name: string; mail: string }

export const contactMessage = ({ reason, topics, name, mail }: ContactAnswers) =>
  `Motivo: ${reason}\nTiene que ver con: ${topics.join(', ')}\n\n${name.trim()}\n${mail.trim()}`

export function personError({ name, mail }: Pick<ContactAnswers, 'name' | 'mail'>) {
  if (!name.trim()) return { field: 'name' as const, text: 'Escribe tu nombre.' }
  if (!isEmail(mail.trim())) return { field: 'mail' as const, text: 'Revisa tu correo: le falta algo.' }
  return null
}

export const mailLink = (site: Pick<SiteContent, 'email' | 'mailSubject'>, answers: ContactAnswers) =>
  `mailto:${site.email}?subject=${encodeURIComponent(site.mailSubject)}&body=${encodeURIComponent(contactMessage(answers))}`
