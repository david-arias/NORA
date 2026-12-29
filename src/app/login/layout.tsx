import type { Metadata } from 'next'
import { D_PATH } from '@/lib/shapes'

export const metadata: Metadata = { title: 'Acceso', robots: { index: false } }

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="panel panel-backdrop grid min-h-dvh place-items-center p-4">
      <div className="pane grid w-full max-w-md gap-6 p-6 sm:p-9">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="h-10 w-fit fill-accent"><path d={D_PATH} /></svg>
        {children}
      </div>
    </main>
  )
}
