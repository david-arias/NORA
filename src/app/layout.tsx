import type { Metadata } from 'next'
import { Archivo } from 'next/font/google'
import { siteUrl } from '@/lib/env'
import { site } from '@/lib/site'
import './globals.css'

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' })

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: `${site.name}: ${site.disciplines}`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, locale: 'es', type: 'website' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={archivo.variable}>
      <body>{children}</body>
    </html>
  )
}
