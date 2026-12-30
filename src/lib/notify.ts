import 'server-only'

export const canNotify = () => Boolean(process.env.RESEND_API_KEY)

/**
 * Aviso por correo con Resend. Sin dominio propio, Resend solo entrega al correo con el que se creó
 * la cuenta. Devuelve el motivo si no sale; nunca lanza: el mensaje ya está guardado en el panel.
 */
export async function notify({ to, subject, text, html, replyTo }: { to: string; subject: string; text: string; html: string; replyTo?: string }): Promise<string | null> {
  const key = process.env.RESEND_API_KEY
  if (!key) return 'Falta la clave RESEND_API_KEY en Vercel.'
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: 'NORA <onboarding@resend.dev>', to: [to], subject, text, html, reply_to: replyTo }),
      signal: AbortSignal.timeout(8000),
    })
    if (response.ok) return null
    if (response.status === 401) return 'Resend no reconoce la clave RESEND_API_KEY.'
    if (response.status === 403) return 'Resend no puede escribir a este correo. Sin un dominio propio, tiene que ser el mismo con el que creaste la cuenta de Resend.'
    if (response.status === 429) return 'Se alcanzó el límite gratuito de Resend por hoy.'
    return `Resend respondió con el error ${response.status}.`
  } catch {
    return 'No se pudo conectar con Resend.'
  }
}
