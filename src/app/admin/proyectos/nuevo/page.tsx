import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth'
import { NewProjectForm } from '@/components/admin/new-project-form'

export const metadata: Metadata = { title: 'Nuevo proyecto' }

export default async function NewProjectPage() {
  await requireAdmin()
  return (
    <>
      <h1>Nuevo proyecto</h1>
      <NewProjectForm />
    </>
  )
}
