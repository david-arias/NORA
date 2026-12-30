import { sectionHref, type SectionId } from './admin-sections'
import { isItemSlot, itemKind, STATEMENT_SLOTS, type FixedSlot, type ImageSlot, type ItemKind } from './site'
import type { ProjectStatus } from './types'

type SlotInfo = { label: string; section: SectionId; effect: string }

/** Nombre de cada hueco fijo del sitio, dónde se edita y qué pasa si se queda sin imagen. */
export const SLOT_INFO: Record<FixedSlot, SlotInfo> = {
  'hero-main': { label: 'Imagen principal', section: 'portada', effect: 'La portada volverá a mostrar la ilustración provisional en su lugar.' },
  'hero-second': { label: 'Imagen secundaria', section: 'portada', effect: 'La portada volverá a mostrar la ilustración provisional en su lugar.' },
  about: { label: 'Tu foto', section: 'sobre-mi', effect: 'La sección «Sobre mí» se quedará sin foto.' },
  'numbers-object': { label: 'Objeto flotante', section: 'sobre-mi', effect: 'Junto a las cifras volverá a verse el dibujo provisional.' },
  'loader-video': { label: 'Video de la transición', section: 'transicion', effect: 'La transición volverá a mostrar el video incluido con el sitio.' },
  'menu-head': { label: 'Cabeza del menú', section: 'menu', effect: 'El menú volverá a mostrar el personaje provisional.' },
  'menu-eyes': { label: 'Blanco de los ojos del menú', section: 'menu', effect: 'El personaje del menú se quedará sin el blanco de los ojos.' },
  'menu-pupils': { label: 'Pupilas del menú', section: 'menu', effect: 'El personaje del menú se quedará sin pupilas.' },
  'menu-front': { label: 'Relieve del menú', section: 'menu', effect: 'El personaje del menú perderá la capa que va por delante de la cara.' },
  'menu-body': { label: 'Cuerpo del menú', section: 'menu', effect: 'El personaje del menú se quedará sin cuello ni hombros.' },
  'menu-lids': { label: 'Párpados del menú', section: 'menu', effect: 'El personaje del menú dejará de parpadear.' },
  'talk-body': { label: 'Personaje que saluda', section: 'contacto', effect: 'La sección final volverá a mostrar el personaje del menú.' },
  'talk-arm': { label: 'Brazo que saluda', section: 'contacto', effect: 'El personaje de la sección final se quedará sin el brazo que saluda.' },
  'talk-face': { label: 'Gesto del personaje que saluda', section: 'contacto', effect: 'El personaje de la sección final no cambiará de gesto al pulsarlo.' },
  ...(Object.fromEntries(STATEMENT_SLOTS.map((slot, index) => [slot, {
    label: `Icono ${index + 1} de la frase`,
    section: 'portada',
    effect: 'Dejará de aparecer alrededor de la frase. Si era el último icono, vuelven los dibujos provisionales.',
  }])) as Record<(typeof STATEMENT_SLOTS)[number], SlotInfo>),
}

const ITEM_INFO: Record<ItemKind, { label: string; section: SectionId; effect: string }> = {
  discipline: { label: 'Tarjeta', section: 'bento', effect: 'La tarjeta volverá a mostrar el dibujo provisional.' },
  tool: { label: 'Logo de', section: 'herramientas', effect: 'La herramienta se verá con el logotipo de la lista o con sus iniciales.' },
  team: { label: 'Logo de', section: 'sobre-mi', effect: 'En su lugar se verá el nombre del equipo.' },
}

/** Datos de cualquier hueco. Uno que este mapa aún no conozca sigue contando como en uso. */
export function slotInfo(slot: ImageSlot, names: Map<string, string>): SlotInfo {
  if (isItemSlot(slot)) {
    const info = ITEM_INFO[itemKind(slot)!]
    return { ...info, label: `${info.label} «${names.get(slot) ?? 'sin nombre'}»` }
  }
  return SLOT_INFO[slot] ?? { label: slot, section: 'portada', effect: 'Dejará de verse en el sitio.' }
}

/**
 * Almacenamiento que incluye el plan gratuito de Supabase (comprobado el 2026-12-30). Lo comparten
 * todos los proyectos de la organización: https://supabase.com/docs/guides/storage/pricing
 */
export const STORAGE_LIMIT = 1024 ** 3

/** Espacio ocupado y libre. El porcentaje no baja de lo que haya ni pasa de 100. */
export function storageUse(items: { bytes: number; use: unknown }[], limit = STORAGE_LIMIT) {
  const used = items.reduce((total, item) => total + item.bytes, 0)
  const unused = items.filter((item) => !item.use)
  return {
    used,
    free: Math.max(0, limit - used),
    percent: Math.min(100, (used / limit) * 100),
    unusedCount: unused.length,
    unusedBytes: unused.reduce((total, item) => total + item.bytes, 0),
  }
}

export type MediaUse =
  | { kind: 'site'; slot: ImageSlot; label: string; href: string; effect: string }
  | { kind: 'project'; projectId: string; imageId: string; label: string; href: string; effect: string }

export type MediaFile = { path: string; bytes: number; createdAt: string }
export type MediaItem = MediaFile & { use: MediaUse | null }

export type ProjectImageRow = {
  id: string
  storage_path: string
  is_cover: boolean
  project: { id: string; title: string; status: ProjectStatus }
}

/** Relaciona cada archivo con el sitio donde aparece. Sin relación, está sin usar. */
export function matchUses(
  files: MediaFile[],
  projectImages: ProjectImageRow[],
  siteImages: { slot: ImageSlot; path: string }[],
  names: Map<string, string> = new Map(),
): MediaItem[] {
  const uses = new Map<string, MediaUse>()
  for (const { id, storage_path, is_cover, project } of projectImages) {
    uses.set(storage_path, {
      kind: 'project',
      projectId: project.id,
      imageId: id,
      label: `${project.title}${is_cover ? ', portada' : ''}`,
      href: `/admin/proyectos/${project.id}`,
      effect: project.status === 'published'
        ? `Desaparecerá de la galería de «${project.title}», que está publicado.`
        : `Desaparecerá de «${project.title}», que no está publicado.`,
    })
  }
  for (const { slot, path } of siteImages) {
    // Se subió para un elemento que se quitó o nunca se guardó: no se ve en ningún sitio.
    if (isItemSlot(slot) && !names.has(slot)) continue
    const info = slotInfo(slot, names)
    uses.set(path, { kind: 'site', slot, label: `Sitio: ${info.label[0].toLowerCase()}${info.label.slice(1)}`, href: sectionHref(info.section), effect: info.effect })
  }
  return files.map((file) => ({ ...file, use: uses.get(file.path) ?? null }))
}
