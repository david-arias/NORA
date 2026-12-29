import type { Highlight } from './types'

type Draft = {
  title: string
  summary: string | null
  problem: string | null
  role: string | null
  solution: string | null
  outcome: string | null
  technologies: string[]
  tagline: string | null
  highlights: Highlight[]
  permission_confirmed: boolean
  images: { alt_text: string | null; caption: string | null }[]
  metadata: { label: string; value: string; is_public: boolean }[]
}

/**
 * Qué exige la base de datos para publicar (private.projects_before_write). Aquí solo se
 * adelanta al panel: quien decide sigue siendo la base de datos.
 */
export function publishChecks(draft: Draft): { label: string; done: boolean }[] {
  const filled = (value: string | null) => Boolean(value?.trim())
  const texts = [
    draft.title, draft.summary, draft.problem, draft.role, draft.solution, draft.outcome,
    draft.tagline, ...draft.technologies, ...draft.highlights.flatMap(({ title, text }) => [title, text]),
    ...draft.images.flatMap((image) => [image.alt_text, image.caption]),
    ...draft.metadata.filter((item) => item.is_public).flatMap((item) => [item.label, item.value]),
  ]
  const checks = [
    { label: 'Resumen', done: filled(draft.summary) },
    { label: 'Problema', done: filled(draft.problem) },
    { label: 'Tu papel', done: filled(draft.role) },
    { label: 'Solución', done: filled(draft.solution) },
    { label: 'Permiso para mostrarlo', done: draft.permission_confirmed },
  ]
  if (draft.images.length > 0) {
    checks.push({ label: 'Texto alternativo en cada imagen', done: draft.images.every((image) => filled(image.alt_text)) })
  }
  if (texts.some((text) => /\[PENDIENTE/i.test(text ?? ''))) checks.push({ label: 'Sin textos [PENDIENTE]', done: false })
  return checks
}
