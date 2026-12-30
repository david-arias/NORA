import type { Metadata } from 'next'
import Link from 'next/link'
import { Icon, type IconName } from '@/components/admin/icons'
import { StatusRing } from '@/components/admin/status-ring'
import { Card, PageTitle } from '@/components/admin/ui'
import { getMessages } from '@/lib/admin-messages'
import { getProjectSummaries } from '@/lib/admin-project'
import { sectionHref } from '@/lib/admin-sections'
import { requireAdmin } from '@/lib/auth'
import { MESSAGE_STATUS } from '@/lib/contact'
import { publicImageUrl } from '@/lib/content'
import { fetchSite } from '@/lib/content/query'
import { count, fileSize, timeAgo } from '@/lib/format'
import { slotInfo } from '@/lib/media'
import { defaultContent, itemNames, itemSlot, type ImageSlot } from '@/lib/site'

export const metadata: Metadata = { title: 'Resumen' }

const row = 'flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 no-underline transition-colors hover:bg-white/8 hover:text-ink'

export default async function OverviewPage() {
  const supabase = await requireAdmin()
  const [projects, site, saved, messages] = await Promise.all([
    getProjectSummaries(),
    fetchSite(supabase),
    supabase.from('site_content').select('content, updated_at').single(),
    getMessages(),
  ])

  const fresh = messages.filter(({ status }) => status === 'new')
  const waiting = messages.filter(({ status }) => status === 'pending')
  const published = projects.filter((project) => project.status === 'published')
  const drafts = projects.filter((project) => project.status === 'draft')
  const ready = drafts.filter((project) => project.missing.length === 0)
  const images = projects.reduce((total, project) => total + project.imageCount, 0)
  const bytes = projects.reduce((total, project) => total + project.imageBytes, 0)
  const names = itemNames(site)
  // Los logos tienen sus propios apartados: aquí solo taparían lo demás.
  const slots = (Object.keys(site.images) as ImageSlot[]).filter((slot) => !/^(tool|team)-/.test(slot))
  const sample = [
    site.storyText === defaultContent.storyText && 'historia',
    site.numbersText === defaultContent.numbersText && 'cifras',
    site.teams.every(({ id }) => defaultContent.teams.some((team) => team.id === id)) && site.teams.length > 0 && 'equipos',
  ].filter(Boolean)
  const plainCards = site.disciplines.filter(({ id }) => !site.images[itemSlot('discipline', id)])

  const todo: { href: string; label: string; note: string }[] = [
    !site.email && { href: sectionHref('contacto'), label: 'Añade tu correo', note: 'Sin él no aparece la página de contacto' },
    sample.length > 0 && { href: sectionHref('sobre-mi'), label: 'Cambia los textos de ejemplo', note: `El sitio aún los muestra en: ${sample.join(', ')}` },
    plainCards.length > 0 && { href: sectionHref('bento'), label: 'Sube las imágenes de «Lo que hago»', note: `Con dibujo provisional: ${plainCards.map(({ title }) => title).join(', ')}` },
    !site.images.about && { href: sectionHref('sobre-mi'), label: 'Sube tu foto', note: 'Acompaña a tu historia' },
    !site.intro && { href: sectionHref('portada'), label: 'Escribe tu presentación breve', note: 'Va debajo del titular' },
    (!site.images['hero-main'] || !site.images['hero-second']) && { href: sectionHref('portada'), label: 'Completa las imágenes de la portada', note: 'Se ve una ilustración provisional' },
    ...published.filter((project) => project.imageCount === 0).map((project) => ({ href: `/admin/proyectos/${project.id}`, label: project.title, note: 'Publicado sin imágenes' })),
    ...drafts.map((project) => ({
      href: `/admin/proyectos/${project.id}`,
      label: project.title,
      note: project.missing.length === 0 ? 'Borrador listo para publicar' : `Falta: ${project.missing.join(', ').toLowerCase()}`,
    })),
  ].filter((item) => item !== false)

  // Hasta el primer guardado, la fila existe pero está vacía: no cuenta como edición.
  const siteSaved = saved.data && Object.keys(saved.data.content as object).length > 0 ? saved.data.updated_at as string : null
  const recent: { href: string; label: string; at: string; icon: IconName }[] = [
    ...projects.map(({ id, title, updatedAt }) => ({ href: `/admin/proyectos/${id}`, label: title, at: updatedAt, icon: 'folder' as const })),
    ...(siteSaved ? [{ href: '/admin/contenido', label: 'Contenido del sitio', at: siteSaved, icon: 'general' as const }] : []),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5)

  const stats: { href: string; label: string; value: number; note: string; icon: IconName }[] = [
    { href: '/admin/proyectos', label: 'Publicados', value: published.length, note: 'Visibles en el sitio', icon: 'published' },
    { href: '/admin/proyectos', label: 'Borradores', value: drafts.length, note: ready.length ? count(ready.length, 'listo para publicar', 'listos para publicar') : 'Solo los ves tú', icon: 'draft' },
    { href: '/admin/media', label: 'Imágenes de proyectos', value: images, note: images ? `Ocupan ${fileSize(bytes)}` : 'Aún no hay ninguna', icon: 'image' },
    { href: '#por-completar', label: 'Por completar', value: todo.length, note: todo.length ? 'Abajo tienes la lista' : 'Todo al día', icon: 'pending' },
  ]

  return (
    <>
      <PageTitle title="Resumen" hint="Cómo está tu portafolio ahora mismo.">
        <Link className="button" href="/admin/proyectos/nuevo"><Icon name="plus" />Nuevo proyecto</Link>
      </PageTitle>

      <ul className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        {stats.map(({ href, label, value, note, icon }) => (
          <li key={label}>
            <Link href={href} className="pane grid h-full content-start gap-1 p-4 no-underline transition-colors hover:border-white/30 hover:text-ink sm:p-5">
              <span className="flex items-start justify-between gap-2">{label}<Icon name={icon} className="size-6 text-accent" /></span>
              <span className="text-4xl font-bold">{value}</span>
              <span className="text-[.9375rem] text-muted">{note}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="grid gap-5">
          <div id="por-completar" className="scroll-mt-28">
            <Card title="Por completar" hint="Nada de esto es obligatorio: lo vacío simplemente no se muestra en el sitio.">
              {todo.length === 0 ? <p>No queda nada pendiente.</p> : (
                <ul className="-mx-3 grid">
                  {todo.map(({ href, label, note }) => (
                    <li key={href + label}>
                      <Link href={href} className={row}>
                        <span className="grid flex-1">
                          <span className="font-medium">{label}</span>
                          <span className="text-[.9375rem] text-muted">{note}</span>
                        </span>
                        <Icon name="arrow" className="size-5 text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
          <Card title="Imágenes del sitio" hint="Las que has puesto fuera de los proyectos.">
            {slots.length === 0 ? (
              <Link href={sectionHref('portada')} className="button button-quiet w-fit">Subir la primera</Link>
            ) : (
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {slots.map((slot) => (
                  <li key={slot}>
                    <Link href={sectionHref(slotInfo(slot, names).section)} className="grid gap-2 no-underline">
                      {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del panel: no gasta transformaciones */}
                      <img src={publicImageUrl(site.images[slot]!.path)} alt="" className="aspect-square w-full rounded-xl border border-white/10 bg-black/30 object-contain p-2" />
                      {slotInfo(slot, names).label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <div className="grid gap-5">
          <Card title="Mensajes" action={<Link href="/admin/mensajes" className="inline-flex min-h-11 items-center">Ver todos</Link>}>
            {fresh.length + waiting.length === 0 ? (
              <p className="text-muted">{messages.length ? 'No queda nada por atender.' : 'Aquí verás a quien te escriba desde el formulario.'}</p>
            ) : (
              <ul className="-mx-3 grid">
                {[...fresh, ...waiting].slice(0, 4).map(({ id, name, reason, status, created_at }) => (
                  <li key={id}>
                    <Link href="/admin/mensajes" className={row}>
                      <span className={`size-2.5 shrink-0 rounded-full ${status === 'new' ? 'bg-accent' : 'border border-iron-grey-800'}`} />
                      <span className="grid flex-1">
                        <span className="truncate font-medium">{name}</span>
                        <span className="truncate text-[.9375rem] text-muted">{MESSAGE_STATUS[status].label}: {reason}</span>
                      </span>
                      <time dateTime={created_at} className="text-sm text-muted">{timeAgo(created_at)}</time>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Estado de los proyectos"><StatusRing projects={projects} /></Card>
          <Card title="Últimas ediciones">
            {recent.length === 0 ? <p className="text-muted">Todavía no has guardado nada.</p> : (
              <ul className="-mx-3 grid">
                {recent.map(({ href, label, at, icon }) => (
                  <li key={href}>
                    <Link href={href} className={row}>
                      <Icon name={icon} className="size-5 text-accent" />
                      <span className="flex-1 truncate">{label}</span>
                      <time dateTime={at} className="text-sm text-muted">{timeAgo(at)}</time>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}
