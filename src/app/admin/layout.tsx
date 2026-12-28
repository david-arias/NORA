import type { Metadata } from 'next'
import Link from 'next/link'
import { logout } from '../login/actions'

export const metadata: Metadata = {
  title: { default: 'Panel', template: '%s · Panel' },
  robots: { index: false },
}

// La autorización no va aquí: un layout no protege las acciones ni se repite al navegar.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="panel">
      <header className="panel-header">
        <Link href="/admin" className="wordmark">Panel</Link>
        <nav aria-label="Panel">
          <Link href="/admin">Proyectos</Link>
          <Link href="/admin/contenido">Contenido del sitio</Link>
          <a href="/" target="_blank" rel="noopener">Ver el sitio</a>
          <form action={logout}><button className="link-button">Cerrar sesión</button></form>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  )
}
