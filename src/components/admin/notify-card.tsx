'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { testNotification } from '@/app/admin/actions'
import { sectionHref } from '@/lib/admin-sections'
import { Card } from './ui'

/** Estado del aviso por correo y una prueba real para comprobarlo. */
export function NotifyCard({ active, email }: { active: boolean; email: string }) {
  const [pending, start] = useTransition()
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)

  function test() {
    setResult(null)
    start(async () => {
      try {
        const answer = await testNotification()
        setResult(answer.ok ? { ok: true, text: `Enviado a ${email}. Si no lo ves, mira en spam.` } : { ok: false, text: answer.error })
      } catch {
        setResult({ ok: false, text: 'No hay conexión. Vuelve a intentarlo.' })
      }
    })
  }

  return (
    <Card title="Aviso por correo" hint={active ? 'Cada mensaje nuevo te llega también por correo.' : 'Sin activar. Los mensajes se guardan aquí igualmente.'}>
      {!active && (
        <ol className="grid list-decimal gap-2 pl-5">
          <li>Crea una cuenta gratuita en <a href="https://resend.com/signup" target="_blank" rel="noopener">Resend</a>{email && <> con <strong className="wrap-anywhere">{email}</strong>: sin un dominio propio, solo puede escribir a ese correo</>}.</li>
          <li>En Resend, entra en «API Keys» y crea una con permiso de envío («Sending access»).</li>
          <li>En Vercel, abre el proyecto, «Settings», «Environment Variables», y guárdala con el nombre <code>RESEND_API_KEY</code>.</li>
          <li>Vuelve a desplegar el sitio desde Vercel y prueba el aviso aquí.</li>
        </ol>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {active && email && (
          <button type="button" className="button button-quiet" disabled={pending} onClick={test}>
            {pending ? 'Enviando…' : 'Enviar una prueba'}
          </button>
        )}
        <p className="wrap-anywhere text-muted">{email ? `Se envía a ${email}.` : 'Aún no has guardado tu correo.'}</p>
        <Link href={sectionHref('contacto')} className="inline-flex min-h-11 items-center">Cambiar correo</Link>
      </div>
      {result && <p role="status" className={`notice ${result.ok ? '' : 'notice-error'}`}>{result.text}</p>}
    </Card>
  )
}
