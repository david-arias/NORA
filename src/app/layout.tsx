import type { Metadata } from 'next'
import { Ubuntu } from 'next/font/google'
import { siteUrl } from '@/lib/env'
import { site } from '@/lib/site'
import './globals.css'

const ubuntu = Ubuntu({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-ubuntu' })

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: `${site.name}: ${site.disciplines}`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, locale: 'es', type: 'website' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={ubuntu.variable}>
      <body>{children}</body>
    </html>
  )
}
