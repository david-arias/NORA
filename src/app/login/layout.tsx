import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Acceso', robots: { index: false } }

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <main className="panel login">{children}</main>
}
