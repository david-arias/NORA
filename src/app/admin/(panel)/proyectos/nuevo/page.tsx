import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth'
import { NewProjectForm } from '@/components/admin/new-project-form'
import { Card, PageTitle } from '@/components/admin/ui'

export const metadata: Metadata = { title: 'Nuevo proyecto' }

export default async function NewProjectPage() {
  await requireAdmin()
  return (
    <>
      <PageTitle title="Nuevo proyecto" />
      <Card
        className="max-w-xl"
        title="Empieza por el título"
        hint="Se guarda como borrador: nadie lo ve hasta que lo publiques."
      >
        <NewProjectForm />
      </Card>
    </>
  )
}
