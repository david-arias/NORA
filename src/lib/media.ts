import { sectionHref, type SectionId } from './admin-sections'
import { disciplineSlot, isDisciplineSlot, STATEMENT_SLOTS, type Discipline, type FixedSlot, type ImageSlot } from './site'
import type { ProjectStatus } from './types'

type SlotInfo = { label: string; section: SectionId; effect: string }

/** Nombre de cada hueco fijo del sitio, dónde se edita y qué pasa si se queda sin imagen. */
export const SLOT_INFO: Record<FixedSlot, SlotInfo> = {
  'hero-main': { label: 'Imagen principal', section: 'portada', effect: 'La portada volverá a mostrar la ilustración provisional en su lugar.' },
  'hero-second': { label: 'Imagen secundaria', section: 'portada', effect: 'La portada volverá a mostrar la ilustración provisional en su lugar.' },
  about: { label: 'Tu foto', section: 'sobre-mi', effect: 'La sección «Sobre mí» se quedará sin foto.' },
  'numbers-object': { label: 'Objeto flotante', section: 'sobre-mi', effect: 'Junto a las cifras volverá a verse el dibujo provisional.' },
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

/** Datos de cualquier hueco. Uno que este mapa aún no conozca sigue contando como en uso. */
export function slotInfo(slot: ImageSlot, disciplines: Pick<Discipline, 'id' | 'title'>[] = []): SlotInfo {
  if (isDisciplineSlot(slot)) {
    const title = disciplines.find(({ id }) => disciplineSlot(id) === slot)?.title
    return { label: `Tarjeta ${title ? `«${title}»` : 'de disciplina'}`, section: 'bento', effect: 'La tarjeta volverá a mostrar el dibujo provisional.' }
  }
  return SLOT_INFO[slot] ?? { label: slot, section: 'portada', effect: 'Dejará de verse en el sitio.' }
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
  disciplines: Pick<Discipline, 'id' | 'title'>[] = [],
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
    const info = slotInfo(slot, disciplines)
    uses.set(path, { kind: 'site', slot, label: `Sitio: ${info.label[0].toLowerCase()}${info.label.slice(1)}`, href: sectionHref(info.section), effect: info.effect })
  }
  return files.map((file) => ({ ...file, use: uses.get(file.path) ?? null }))
}
