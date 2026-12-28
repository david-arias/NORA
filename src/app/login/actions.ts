'use server'

import { redirect } from 'next/navigation'
import { createSessionClient } from '@/lib/supabase/server'

export type LoginState = { error: string } | null

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const supabase = await createSessionClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get('email') ?? ''),
    password: String(form.get('password') ?? ''),
  })
  if (error) {
    return error.status === 400
      ? { error: 'El correo o la contraseña no son correctos.' }
      : { error: 'No se pudo iniciar sesión. Espera un momento y vuelve a intentarlo.' }
  }
  redirect('/login/mfa')
}

export async function logout() {
  const supabase = await createSessionClient()
  await supabase.auth.signOut({ scope: 'local' })
  redirect('/login')
}

export type EnrollState = { error: string } | { factorId: string; qr: string; secret: string } | null

export async function enroll(): Promise<EnrollState> {
  const supabase = await createSessionClient()
  const { data: factors } = await supabase.auth.mfa.listFactors()
  if (!factors || factors.totp.length > 0) redirect('/login/mfa')

  // Un alta abandonada deja un factor sin verificar que impediría repetirla.
  for (const factor of factors.all) {
    if (factor.status === 'unverified') await supabase.auth.mfa.unenroll({ factorId: factor.id })
  }
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', issuer: 'NORA' })
  if (error) return { error: 'No se pudo crear el segundo factor. Vuelve a intentarlo.' }
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret }
}

export async function verify(_: LoginState, form: FormData): Promise<LoginState> {
  const supabase = await createSessionClient()
  const { error } = await supabase.auth.mfa.challengeAndVerify({
    factorId: String(form.get('factorId') ?? ''),
    code: String(form.get('code') ?? '').replace(/\s/g, ''),
  })
  if (error) return { error: 'El código no es válido o ha caducado. Prueba con el siguiente.' }
  redirect('/admin')
}
