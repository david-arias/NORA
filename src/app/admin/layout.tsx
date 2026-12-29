import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { default: 'Panel', template: '%s · Panel' },
  robots: { index: false },
}

// La vista previa queda fuera del grupo (panel): se ve como el sitio, sin menú lateral.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children
}
