'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useRef, type MouseEvent } from 'react'
import { logout } from '@/app/login/actions'
import { CONTENT_SECTIONS, readSection, sectionHref } from '@/lib/admin-sections'
import { D_PATH } from '@/lib/shapes'
import { Icon, type IconName } from './icons'
import { PanelSearch, type SearchProject } from './search'
import { iconButton } from './ui'

const CONTENT = '/admin/contenido'

function NavLink({ href, icon, label, current, badge = 0 }: { href: string; icon: IconName; label: string; current: boolean; badge?: number }) {
  // Cambiar de apartado dentro del contenido no pide nada al servidor ni pierde lo escrito.
  const onClick = (event: MouseEvent) => {
    if (location.pathname !== CONTENT || !href.startsWith(`${CONTENT}?`)) return
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    window.history.pushState(null, '', href)
    window.scrollTo(0, 0)
  }
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={current ? 'page' : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-xl border px-3 no-underline transition-colors hover:text-ink ${
        current
          ? 'border-white/15 bg-white/12 font-medium text-ink shadow-[inset_0_1px_0_rgb(255_255_255/.15)]'
          : 'border-transparent text-iron-grey-900 hover:bg-white/6'
      }`}
    >
      <Icon name={icon} className={`size-5 ${current ? 'text-accent' : ''}`} />
      {label}
      {badge > 0 && (
        <span className="ml-auto rounded-full bg-action px-2 py-0.5 text-sm font-bold text-ink tabular-nums">
          {badge}<span className="sr-only"> sin atender</span>
        </span>
      )}
    </Link>
  )
}

function Sidebar({ name, email, unread }: { name: string; email: string; unread: number }) {
  const pathname = usePathname()
  const section = readSection(useSearchParams().get('seccion'))
  return (
    <div className="flex h-full flex-col gap-7 overflow-y-auto p-4">
      <Link href="/admin" className="flex min-h-11 items-center gap-3 px-2 text-ink no-underline hover:text-ink">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="h-8 fill-accent"><path d={D_PATH} /></svg>
        <span className="grid leading-tight">
          <span className="truncate text-lg font-bold">{name}</span>
          <span className="text-sm text-muted">Administrador</span>
        </span>
      </Link>
      <nav aria-label="Panel" className="grid gap-1">
        <NavLink href="/admin" icon="home" label="Resumen" current={pathname === '/admin'} />
        <NavLink href="/admin/proyectos" icon="folder" label="Proyectos" current={pathname.startsWith('/admin/proyectos')} />
        <NavLink href="/admin/media" icon="media" label="Media" current={pathname === '/admin/media'} />
        <NavLink href="/admin/mensajes" icon="mensajes" label="Mensajes" current={pathname === '/admin/mensajes'} badge={unread} />
        <p id="nav-content" className="px-3 pt-5 pb-1.5 text-sm text-muted">Contenido del sitio</p>
        <ul aria-labelledby="nav-content" className="grid gap-1">
          {CONTENT_SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <NavLink href={sectionHref(id)} icon={id} label={label} current={pathname === CONTENT && section === id} />
            </li>
          ))}
        </ul>
      </nav>
      <form action={logout} className="mt-auto flex items-center gap-2 border-t border-white/10 pt-4">
        <p className="flex-1 truncate pl-2 text-sm text-muted" title={email}>{email}</p>
        <button className={iconButton} title="Cerrar sesión">
          <Icon name="logout" /><span className="sr-only">Cerrar sesión</span>
        </button>
      </form>
    </div>
  )
}

/** Estructura del panel: menú lateral, buscador y fondo. En móvil, el menú se abre como cajón. */
export function PanelShell({
  name,
  email,
  projects,
  unread,
  children,
}: {
  name: string
  email: string
  projects: SearchProject[]
  unread: number
  children: React.ReactNode
}) {
  const drawer = useRef<HTMLDialogElement>(null)
  const address = `${usePathname()}?${useSearchParams()}`

  useEffect(() => drawer.current?.close(), [address])

  return (
    <div className="panel panel-backdrop min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <a href="#contenido" className="skip-link">Saltar al contenido</a>
      <aside className="sticky top-0 hidden h-dvh border-r border-white/10 bg-white/4 lg:block">
        <Sidebar name={name} email={email} unread={unread} />
      </aside>
      <dialog
        ref={drawer}
        aria-label="Menú del panel"
        className="glass m-0 h-dvh max-h-none w-[min(19rem,86vw)] max-w-none border-y-0 border-l-0 bg-yale-blue-100/95 p-0 text-ink backdrop:bg-black/60"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <button type="button" className={`${iconButton} absolute top-4 right-4 z-10`} onClick={() => drawer.current?.close()}>
          <Icon name="close" /><span className="sr-only">Cerrar menú</span>
        </button>
        <Sidebar name={name} email={email} unread={unread} />
      </dialog>

      <div>
        <header className="sticky top-0 z-30 flex items-center gap-3 px-4 py-3 backdrop-blur-xl sm:px-8 lg:py-5">
          <button type="button" className={`${iconButton} lg:hidden`} onClick={() => drawer.current?.showModal()}>
            <span className="relative">
              <Icon name="menu" />
              {unread > 0 && <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 size-2.5 rounded-full bg-accent" />}
            </span>
            <span className="sr-only">Abrir menú{unread > 0 && ', hay mensajes nuevos'}</span>
          </button>
          <PanelSearch projects={projects} />
          <a href="/" target="_blank" rel="noopener" className={`${iconButton} ml-auto sm:flex sm:w-auto sm:gap-2 sm:px-4`}>
            <Icon name="external" /><span className="max-sm:sr-only">Ver el sitio</span>
          </a>
        </header>
        <main id="contenido" className="mx-auto grid max-w-[84rem] gap-7 px-4 pt-5 pb-8 sm:px-8">{children}</main>
      </div>
    </div>
  )
}
