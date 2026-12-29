'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Cierre de cada página. En la de contacto, invitar a escribir sobra: basta con el pie. */
export function SiteEnd({ talk, plain }: { talk: ReactNode; plain: ReactNode }) {
  return usePathname() === '/contacto' ? plain : talk
}
