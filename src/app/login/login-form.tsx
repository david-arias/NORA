'use client'

import { useActionState } from 'react'
import { login } from './actions'

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null)
  return (
    <form action={action} className="stack">
      <label className="field">
        Correo
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="field">
        Contraseña
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {state && <p role="alert" className="notice notice-error">{state.error}</p>}
      <button className="button" disabled={pending}>{pending ? 'Entrando…' : 'Entrar'}</button>
    </form>
  )
}
