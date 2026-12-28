import { supabaseEnv } from '@/lib/env'
import { logout } from './actions'
import { LoginForm } from './login-form'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  if (!supabaseEnv()) {
    return (
      <>
        <h1>Panel sin configurar</h1>
        <p>Faltan las variables de Supabase en este entorno.</p>
      </>
    )
  }
  if (error === 'forbidden') {
    return (
      <>
        <h1>Sin acceso</h1>
        <p>Esta cuenta no está autorizada para administrar el portafolio.</p>
        <form action={logout}><button className="button">Cerrar sesión</button></form>
      </>
    )
  }
  return (
    <>
      <h1>Entrar al panel</h1>
      <LoginForm />
    </>
  )
}
