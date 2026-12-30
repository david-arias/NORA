import { Chrome } from '@/components/site/chrome'
import { SiteEnd } from '@/components/site/site-end'
import { Talk } from '@/components/site/talk'
import { wrap } from '@/components/site/ui'
import { getContent } from '@/lib/content'
import { characterArt } from '@/lib/character'
import { loaderArt } from '@/lib/loader'
import { hasAbout, hasContact } from '@/lib/site'

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const { site, imageUrl } = await getContent()
  const contact = hasContact(site)
  const items = [
    { href: '/', label: site.menuHome },
    { href: '/proyectos', label: site.menuProjects },
    ...(hasAbout(site) ? [{ href: '/#sobre-mi', label: site.menuAbout }] : []),
    ...(contact ? [{ href: '/contacto', label: site.menuContact }] : []),
  ]

  return (
    <Chrome
      name={site.name}
      items={items}
      cta={contact ? { href: '/contacto', label: site.contactLabel } : null}
      footer={{ email: site.email, headline: site.headline, availability: site.availability, location: site.location, links: site.links, copyLabel: site.talkCopy }}
      art={characterArt(site.images, imageUrl)}
      loader={{ text: site.loaderText || site.name, art: loaderArt(site, imageUrl) }}
    >
      <main>{children}</main>
      <SiteEnd
        talk={<Talk site={site} imageUrl={imageUrl} />}
        plain={
          <footer className="border-t border-iron-grey-300 py-6">
            <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-muted`}>
              <p>{site.name}</p>
              <ul className="flex flex-wrap gap-x-6">
                {site.links.map(({ label, url }) => (
                  <li key={url}><a href={url} rel="me noopener" className="inline-flex min-h-11 items-center">{label}</a></li>
                ))}
              </ul>
            </div>
          </footer>
        }
      />
    </Chrome>
  )
}
