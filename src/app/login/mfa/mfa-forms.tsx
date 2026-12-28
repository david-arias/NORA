'use client'

import { useActionState } from 'react'
import { enroll, verify } from '../actions'

export function CodeForm({ factorId }: { factorId: string }) {
  const [state, action, pending] = useActionState(verify, null)
  return (
    <form action={action} className="stack">
      <input type="hidden" name="factorId" value={factorId} />
      <label className="field">
        Código de 6 dígitos de tu app de autenticación
        <input
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]{6,7}"
          required
          autoFocus
        />
      </label>
      {state && <p role="alert" className="notice notice-error">{state.error}</p>}
      <button className="button" disabled={pending}>{pending ? 'Comprobando…' : 'Continuar'}</button>
    </form>
  )
}

export function EnrollForm() {
  const [state, action, pending] = useActionState(enroll, null)

  if (state && 'factorId' in state) {
    return (
      <div className="stack">
        <p>Escanea este código con tu app de autenticación y escribe el número que aparezca.</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- es un SVG en línea */}
        <img className="qr" src={state.qr} alt="Código QR para activar el segundo factor" width={200} height={200} />
        <p>
          ¿No puedes escanearlo? Escribe esta clave: <code>{state.secret}</code>
        </p>
        <CodeForm factorId={state.factorId} />
      </div>
    )
  }
  return (
    <form action={action} className="stack">
      <p>El panel lo exige. Necesitas una app como Google Authenticator, 1Password o Contraseñas de Apple.</p>
      {state && <p role="alert" className="notice notice-error">{state.error}</p>}
      <button className="button" disabled={pending}>{pending ? 'Preparando…' : 'Mostrar código QR'}</button>
    </form>
  )
}
