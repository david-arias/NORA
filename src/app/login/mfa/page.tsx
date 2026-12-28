import { redirect } from 'next/navigation'
import { createSessionClient } from '@/lib/supabase/server'
import { logout } from '../actions'
import { CodeForm, EnrollForm } from './mfa-forms'

export default async function MfaPage() {
  const supabase = await createSessionClient()
  const { data } = await supabase.auth.getClaims()
  if (!data) redirect('/login')
  if (data.claims.aal === 'aal2') redirect('/admin')

  const { data: factors, error } = await supabase.auth.mfa.listFactors()
  if (error) throw new Error('No se pudo consultar el segundo factor', { cause: error })
  const factor = factors.totp[0]

  return (
    <>
      <h1>{factor ? 'Código de acceso' : 'Activa el segundo factor'}</h1>
      {factor ? <CodeForm factorId={factor.id} /> : <EnrollForm />}
      <form action={logout}><button className="link-button">Cerrar sesión</button></form>
    </>
  )
}
