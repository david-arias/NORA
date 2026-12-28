import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ContactForm } from '@/components/site/contact-form'
import { wrap } from '@/components/site/ui'
import { getContent } from '@/lib/content'
import { hasContact } from '@/lib/site'

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent()
  return { title: site.menuContact, alternates: { canonical: '/contacto' } }
}

export default async function ContactPage() {
  const { site } = await getContent()
  if (!hasContact(site)) notFound()
  const { email, reasonTitle, reasons, topicTitle, topicOther, personTitle, reviewTitle, mailSubject } = site

  return (
    <section className={`${wrap} flex min-h-svh flex-col justify-between gap-16 pt-32 pb-14`}>
      <div>
        <ContactForm
          texts={{ email, reasonTitle, reasons, topicTitle, topicOther, personTitle, reviewTitle, mailSubject }}
          topics={site.disciplines.map(({ title }) => title)}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-1 text-muted">
        <p>También puedes escribir a <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center wrap-anywhere text-ink">{email}</a></p>
        {site.availability && <p>{site.availability}</p>}
      </div>
    </section>
  )
}
