'use client'

import { useActionState } from 'react'
import { createProject } from '@/app/admin/actions'

export function NewProjectForm() {
  const [state, action, pending] = useActionState(createProject, null)
  return (
    <form action={action} className="stack narrow">
      <label className="field">
        Título
        <input name="title" required maxLength={120} autoFocus />
      </label>
      {state && <p role="alert" className="notice notice-error">{state.error}</p>}
      <button className="button" disabled={pending}>{pending ? 'Creando…' : 'Crear borrador'}</button>
    </form>
  )
}
