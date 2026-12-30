'use server'

import { after } from 'next/server'
import { contactMessage, readAnswers } from '@/lib/contact'
import { getContent } from '@/lib/content'
import { siteUrl, supabaseEnv } from '@/lib/env'
import { canNotify, notify } from '@/lib/notify'
import { createPublicClient } from '@/lib/supabase/public'

export type SendResult = { ok: true } | { ok: false; error: string }

/** Guarda la respuesta del formulario y avisa a Devius. `trap` es un campo que solo rellenan los robots. */
export async function sendMessage(input: unknown, trap: unknown): Promise<SendResult> {
  if (trap) return { ok: true }
  const answers = readAnswers(input)
  if (!answers) return { ok: false, error: 'Falta algún dato. Revisa tus respuestas.' }

  const env = supabaseEnv()
  if (!env) return { ok: false, error: 'El envío no está disponible ahora mismo.' }
  const { error } = await createPublicClient(env).rpc('send_contact_message', {
    p_reason: answers.reason,
    p_topics: answers.topics,
    p_name: answers.name,
    p_email: answers.mail,
    p_message: answers.message,
  })
  if (error) {
    if (error.code === 'P0429') return { ok: false, error: 'Ya recibí varios mensajes seguidos. Prueba de nuevo más tarde.' }
    console.error('No se guardó un mensaje de contacto:', error.code)
    return { ok: false, error: 'No se pudo enviar.' }
  }

  // El visitante no espera por el aviso, y un fallo del correo no pierde el mensaje.
  if (canNotify()) {
    after(async () => {
      const { site } = await getContent()
      if (!site.email) return
      const problem = await notify({
        to: site.email,
        subject: `${site.mailSubject}: ${answers.name}`,
        text: `${contactMessage(answers)}\n\nVer en el panel: ${new URL('/admin/mensajes', siteUrl())}`,
        replyTo: answers.mail,
      })
      if (problem) console.error('No salió el aviso de contacto:', problem)
    })
  }
  return { ok: true }
}
