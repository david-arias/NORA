import Link from 'next/link'
import { site } from '@/lib/site'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <header className="site-header">
        <Link href="/" className="wordmark">{site.name}</Link>
        <nav aria-label="Principal"><Link href="/proyectos">Proyectos</Link></nav>
      </header>
      <main id="contenido">{children}</main>
      <footer className="site-footer">
        <p>{site.name}</p>
        <Link href="/proyectos">Todos los proyectos</Link>
      </footer>
    </div>
  )
}
