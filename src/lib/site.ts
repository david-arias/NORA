// Contenido general del sitio. Se edita en /admin/contenido y se guarda en site_content.
// Lo que falta en la base de datos usa estos textos iniciales; lo que se guarda vacío no se muestra.

import { GLYPHS, type GlyphName } from './glyphs'
import { isHexColor, LOADER_MAX_SECONDS, LOADER_SAMPLE_COLOR, LOADER_SIZE } from './loader'
import { slugify } from './slug'
import { plainName } from './tools'

/** Las herramientas de una disciplina son identificadores de la biblioteca `tools`. */
export type Discipline = { id: string; title: string; text: string; glyph: GlyphName; tools: string[] }
/** Marca con logo. `color` conserva sus colores; si no, toma el del sitio. */
export type Brand = { id: string; name: string; color: boolean }
/** `band`: aparece también en la cinta de tecnologías. */
export type Tool = Brand & { band: boolean }
export type SiteLink = { label: string; url: string }

/** Textos de una sola pieza: etiqueta en el panel, longitud máxima y si es obligatorio. */
export const TEXT_FIELDS = {
  name: { label: 'Nombre público', max: 60, required: true },
  description: { label: 'Descripción para buscadores', max: 200 },
  headline: { label: 'Oficio', max: 120, required: true },
  heroLine1: { label: 'Titular, línea 1', max: 24, required: true },
  heroLine2: { label: 'Titular, línea 2', max: 24 },
  heroLine3: { label: 'Titular, línea 3', max: 16 },
  intro: { label: 'Presentación breve', max: 300 },
  heroButton: { label: 'Texto del botón', max: 30, required: true },
  ringText: { label: 'Texto del sello giratorio', max: 60 },
  statement: { label: 'Frase grande', max: 200 },
  storyTitle: { label: 'Título', max: 60 },
  storyText: { label: 'Tu historia', max: 4000 },
  numbersText: { label: 'Texto', max: 600 },
  teamsTitle: { label: 'Título', max: 80 },
  teamsNote: { label: 'Etiqueta', max: 60 },
  disciplinesTitle: { label: 'Título', max: 60 },
  projectsTitle: { label: 'Título', max: 60, required: true },
  projectsIntro: { label: 'Texto de la página de proyectos', max: 300 },
  projectsAll: { label: 'Botón hacia todos los proyectos', max: 40, required: true },
  caseProblem: { label: 'Problema', max: 40, required: true },
  caseSolution: { label: 'Solución', max: 40, required: true },
  caseOutcome: { label: 'Resultado', max: 40, required: true },
  caseTools: { label: 'Herramientas', max: 40, required: true },
  caseGallery: { label: 'Galería', max: 40, required: true },
  caseRelated: { label: 'Otros proyectos', max: 40, required: true },
  caseNext: { label: 'Proyecto siguiente', max: 40, required: true },
  contactTitle: { label: 'Título', max: 80 },
  contactLabel: { label: 'Texto del botón', max: 30, required: true },
  email: { label: 'Correo de contacto', max: 200 },
  availability: { label: 'Disponibilidad', max: 160 },
  location: { label: 'Ubicación', max: 60 },
  talkOpenTitle: { label: 'Título de las etiquetas', max: 40 },
  talkCopy: { label: 'Botón de copiar', max: 30, required: true },
  talkDetails: { label: 'Botón hacia el formulario', max: 30, required: true },
  menuHome: { label: 'Inicio', max: 20, required: true },
  menuProjects: { label: 'Proyectos', max: 20, required: true },
  menuAbout: { label: 'Sobre mí', max: 20, required: true },
  menuContact: { label: 'Contacto', max: 20, required: true },
  reasonTitle: { label: 'Pregunta 1: motivo', max: 80, required: true },
  topicTitle: { label: 'Pregunta 2: tema', max: 80, required: true },
  topicOther: { label: 'Opción extra de la pregunta 2', max: 60, required: true },
  personTitle: { label: 'Pregunta 3: datos', max: 80, required: true },
  phoneLabel: { label: 'Campo para el teléfono', max: 60, required: true },
  messageLabel: { label: 'Campo para el mensaje', max: 60, required: true },
  reviewTitle: { label: 'Título de la revisión', max: 80, required: true },
  sendLabel: { label: 'Botón de enviar', max: 30, required: true },
  sendNotesTitle: { label: 'Título de las notas', max: 60 },
  sentTitle: { label: 'Título al terminar', max: 60, required: true },
  sentText: { label: 'Texto al terminar', max: 200 },
  mailSubject: { label: 'Asunto del aviso', max: 100, required: true },
  loaderText: { label: 'Texto junto a la barra', max: 40 },
} as const satisfies Record<string, { label: string; max: number; required?: boolean }>

export type TextKey = keyof typeof TEXT_FIELDS
export type SiteContent = Record<TextKey, string> & {
  disciplines: Discipline[]
  heroWords: string[]
  wavePhrases: string[]
  statementAccents: string[]
  numbersLines: string[]
  tools: Tool[]
  teams: Brand[]
  talkOpen: string[]
  talkGreetings: string[]
  reasons: string[]
  sendNotes: string[]
  links: SiteLink[]
  /** Transición entre páginas: video encendido, color de la pantalla, tiempo mínimo a la vista y ancho. */
  loaderVideo: boolean
  loaderColor: string
  loaderSeconds: number
  loaderSize: number
}

/** Imágenes que se cambian desde el panel. Cada una ocupa un hueco fijo del diseño. */
export const STATEMENT_SLOTS = [
  'statement-1', 'statement-2', 'statement-3', 'statement-4',
  'statement-5', 'statement-6', 'statement-7', 'statement-8',
] as const
/** Capas del personaje del menú: ver src/lib/character.ts. */
export const MENU_SLOTS = ['menu-head', 'menu-eyes', 'menu-pupils', 'menu-front', 'menu-body', 'menu-lids'] as const
/** Capas del personaje que saluda al final del sitio: ver src/lib/talk.ts. */
export const TALK_SLOTS = ['talk-body', 'talk-arm', 'talk-face'] as const
export const IMAGE_SLOTS = ['hero-main', 'hero-second', 'about', 'numbers-object', 'loader-video', ...MENU_SLOTS, ...TALK_SLOTS, ...STATEMENT_SLOTS] as const
export type FixedSlot = (typeof IMAGE_SLOTS)[number]
/** Cada disciplina, herramienta y equipo tiene además su propio hueco. */
export type ItemKind = 'discipline' | 'tool' | 'team'
export type ItemSlot = `${ItemKind}-${string}`
export type ImageSlot = FixedSlot | ItemSlot

export const itemSlot = (kind: ItemKind, id: string): ItemSlot => `${kind}-${id}`
export const itemKind = (slot: string) => (/^(discipline|tool|team)-[a-z0-9-]{1,80}$/.exec(slot)?.[1] ?? null) as ItemKind | null
export const isItemSlot = (slot: string): slot is ItemSlot => itemKind(slot) !== null
export const isImageSlot = (slot: string): slot is ImageSlot =>
  (IMAGE_SLOTS as readonly string[]).includes(slot) || isItemSlot(slot)

export type SiteImage = { path: string; alt: string; width: number; height: number }
/** Datos por hueco. Los de cada elemento no se conocen de antemano. */
export type BySlot<T> = { [slot in FixedSlot]?: T } & { [slot: ItemSlot]: T }
export type SiteImages = BySlot<SiteImage>
export type Site = SiteContent & { images: SiteImages }

const tool = (name: string, band = true): Tool => ({ id: slugify(name), name, color: false, band })
const team = (name: string): Brand => ({ id: slugify(name), name, color: false })

// Los textos de «Sobre mí» son de relleno a propósito: Devius los cambia desde el panel.
export const defaultContent: SiteContent = {
  name: 'Devius',
  description: 'Portafolio de Devius: proyectos de diseño gráfico, UX/UI y desarrollo frontend.',
  headline: 'Diseño gráfico, UX/UI y desarrollo frontend',
  heroLine1: 'Ideas claras.',
  heroLine2: 'Interfaces útiles.',
  heroLine3: 'Todo con',
  heroWords: ['diseño', 'intención', 'código', 'detalle'],
  wavePhrases: ['Diseño gráfico', 'UX/UI', 'Desarrollo frontend'],
  intro: '',
  heroButton: 'Ver proyectos',
  ringText: 'Diseño gráfico ✳ UX/UI ✳ Frontend ✳',
  statement: 'Diseño la pieza, pienso cómo se usa y la convierto en código.',
  statementAccents: ['pieza', 'usa', 'código'],
  storyTitle: 'Aquí va tu título',
  storyText: ':estrella: Este es un texto de ejemplo. :trebol: Aquí contarás quién eres :molino: y cómo llegaste a lo que haces hoy. Cada icono :estrella: se coloca desde el panel, en el punto de la frase que quieras. :globo:\n\n:estallido: Este es otro párrafo de ejemplo. Sirve para ver cómo respira la sección cuando la historia es más larga :flor: y se reparte en varias partes.',
  numbersLines: ['00 años. :medias:', '00 proyectos :puntos:', 'de ejemplo. :estrella:'],
  numbersText: 'Texto de ejemplo: aquí irán tus sectores :aro:, tus especialidades :puntos:, tus intereses :atomo: y los lugares donde trabajas :globo:. Una o dos frases son suficientes :ondas:, sin prisa.',
  teamsTitle: 'Equipos con los que he trabajado',
  teamsNote: '00 equipos · texto de ejemplo',
  teams: ['Equipo uno', 'Equipo dos', 'Equipo tres', 'Equipo cuatro', 'Equipo cinco', 'Equipo seis', 'Equipo siete', 'Equipo ocho', 'Equipo nueve', 'Equipo diez'].map(team),
  // Las de la cinta son las que usa este mismo sitio.
  tools: [
    ...['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'HTML', 'CSS', 'Supabase', 'Vercel', 'GitHub'].map((name) => tool(name)),
    ...['Herramienta 1', 'Herramienta 2', 'Herramienta 3'].map((name) => tool(name, false)),
  ],
  disciplinesTitle: 'Lo que hago',
  projectsTitle: 'Proyectos',
  projectsIntro: '',
  projectsAll: 'Ver todos los proyectos',
  caseProblem: 'El problema',
  caseSolution: 'Cómo lo resolví',
  caseOutcome: 'El resultado',
  caseTools: 'Hecho con',
  caseGallery: 'Así quedó',
  caseRelated: 'Más proyectos',
  caseNext: 'Siguiente proyecto',
  contactTitle: '¿Hablamos?',
  contactLabel: 'Escríbeme',
  email: '',
  availability: '',
  location: '',
  talkOpenTitle: 'Abierto a',
  talkOpen: ['Ofertas de trabajo', 'Colaboraciones', 'Proyectos'],
  talkGreetings: ['¡Hola!', '¿Qué construimos?', 'Cuéntame tu idea', '¡Vamos con todo!'],
  talkCopy: 'Copiar correo',
  talkDetails: 'Enviar detalles',
  menuHome: 'Inicio',
  menuProjects: 'Proyectos',
  menuAbout: 'Sobre mí',
  menuContact: 'Contacto',
  reasonTitle: '¿De qué quieres hablar?',
  topicTitle: '¿Con qué tiene que ver?',
  topicOther: 'Aún no lo sé',
  personTitle: '¿A quién le respondo?',
  phoneLabel: 'Teléfono o WhatsApp (opcional)',
  messageLabel: 'Cuéntame más (opcional)',
  reviewTitle: '¿Todo listo?',
  sendLabel: 'Enviar mensaje',
  sendNotesTitle: 'Qué pasa después',
  sendNotes: ['Tu mensaje me llega directo desde aquí.', 'Te respondo al correo que dejaste.', 'Solo uso tus datos para responderte.'],
  sentTitle: '¡Mensaje enviado!',
  sentText: 'Gracias por escribir. Te respondo al correo que dejaste.',
  mailSubject: 'Contacto desde el portafolio',
  disciplines: [
    { id: 'diseno-grafico', title: 'Diseño gráfico', text: 'Identidad, composición y piezas visuales.', glyph: 'd', tools: ['herramienta-1', 'herramienta-2', 'herramienta-3'] },
    { id: 'ux-ui', title: 'UX/UI', text: 'Recorridos, interfaces y prototipos que se entienden.', glyph: 'puntos', tools: ['herramienta-1', 'herramienta-2', 'herramienta-3'] },
    { id: 'frontend', title: 'Desarrollo frontend', text: 'Del diseño al navegador, con código propio.', glyph: 'molino', tools: ['html', 'css', 'react', 'next-js'] },
  ],
  reasons: ['Una oferta de trabajo', 'Una colaboración', 'Un proyecto que viste aquí', 'Otra cosa'],
  links: [],
  loaderText: '',
  loaderVideo: true,
  loaderColor: LOADER_SAMPLE_COLOR,
  loaderSeconds: 1.25,
  loaderSize: 50,
}

const MAX_ITEMS = 12
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const list = (value: unknown) => (Array.isArray(value) ? value : [])

export const isEmail = (value: string) => /^[^\s@?&,;:<>"]+@[^\s@?&,;:<>"]+\.[^\s@?&,;:<>"]+$/.test(value)
export function isHttpsUrl(value: string): boolean {
  return /^https:\/\/\S+$/.test(value) && URL.canParse(value)
}

/** Marcas guardadas. Antes eran solo nombres: a esos se les da un identificador estable. */
function readBrands(value: unknown): Tool[] {
  const seen = new Set<string>()
  return list(value).flatMap((item, index) => {
    const saved = isRecord(item)
    const name = text(saved ? item.name : item)
    const id = saved ? text(item.id) : slugify(name) || `marca-${index + 1}`
    if (!name || !id || seen.has(id)) return []
    seen.add(id)
    return [{ id, name, color: saved && item.color === true, band: saved && item.band === true }]
  })
}

/** Completa y limpia lo guardado. Nunca falla: un dato mal formado no debe tirar el sitio. */
export function readContent(raw: unknown): SiteContent {
  const input = isRecord(raw) ? raw : {}
  const content = { ...defaultContent }
  for (const key of Object.keys(TEXT_FIELDS) as TextKey[]) {
    if (typeof input[key] !== 'string') continue
    const value = text(input[key])
    if (value || !('required' in TEXT_FIELDS[key])) content[key] = value
  }
  if (typeof input.loaderVideo === 'boolean') content.loaderVideo = input.loaderVideo
  if (isHexColor(text(input.loaderColor))) content.loaderColor = text(input.loaderColor).toLowerCase()
  if (typeof input.loaderSeconds === 'number' && Number.isFinite(input.loaderSeconds)) {
    content.loaderSeconds = Math.min(LOADER_MAX_SECONDS, Math.max(0, input.loaderSeconds))
  }
  if (typeof input.loaderSize === 'number' && Number.isFinite(input.loaderSize)) {
    content.loaderSize = Math.min(LOADER_SIZE.max, Math.max(LOADER_SIZE.min, input.loaderSize))
  }
  if (Array.isArray(input.tools)) content.tools = readBrands(input.tools)
  if (Array.isArray(input.disciplines)) {
    content.disciplines = input.disciplines.filter(isRecord).map((item) => {
      // Lo guardado antes de que existieran el icono y las herramientas usa los iniciales.
      const initial = defaultContent.disciplines.find(({ id }) => id === item.id)
      return {
        id: text(item.id),
        title: text(item.title),
        text: text(item.text),
        glyph: Object.hasOwn(GLYPHS, text(item.glyph)) ? (text(item.glyph) as GlyphName) : initial?.glyph ?? 'd',
        tools: Array.isArray(item.tools) ? item.tools.map(text).filter(Boolean) : initial?.tools ?? [],
      }
    }).filter((item) => item.id && item.title)
  }
  // Las disciplinas guardadas antes de la biblioteca llevan nombres: se añaden a ella los que falten.
  if (!Array.isArray(input.tools)) {
    const known = new Map(content.tools.map(({ id, name }) => [plainName(name), id]))
    const added: Tool[] = []
    content.disciplines = content.disciplines.map((item) => ({
      ...item,
      tools: item.tools.map((name) => {
        const key = plainName(name)
        const id = known.get(key) ?? (slugify(name) || `herramienta-${key || 'nueva'}`)
        if (!known.has(key)) {
          known.set(key, id)
          added.push({ ...tool(name, false), id })
        }
        return id
      }),
    }))
    content.tools = [...content.tools, ...added]
  }
  const library = new Set(content.tools.map(({ id }) => id))
  content.disciplines = content.disciplines.map((item) => ({ ...item, tools: [...new Set(item.tools)].filter((id) => library.has(id)) }))
  if (Array.isArray(input.heroWords)) content.heroWords = input.heroWords.map(text).filter(Boolean)
  if (Array.isArray(input.wavePhrases)) content.wavePhrases = input.wavePhrases.map(text).filter(Boolean)
  if (Array.isArray(input.statementAccents)) content.statementAccents = input.statementAccents.map(text).filter(Boolean)
  if (Array.isArray(input.numbersLines)) content.numbersLines = input.numbersLines.map(text).filter(Boolean)
  if (Array.isArray(input.teams)) content.teams = readBrands(input.teams).map(({ id, name, color }) => ({ id, name, color }))
  if (Array.isArray(input.talkOpen)) content.talkOpen = input.talkOpen.map(text).filter(Boolean)
  if (Array.isArray(input.talkGreetings)) content.talkGreetings = input.talkGreetings.map(text).filter(Boolean)
  if (Array.isArray(input.sendNotes)) content.sendNotes = input.sendNotes.map(text).filter(Boolean)
  if (Array.isArray(input.reasons)) {
    const reasons = input.reasons.map(text).filter(Boolean)
    if (reasons.length > 0) content.reasons = reasons
  }
  if (Array.isArray(input.links)) {
    content.links = input.links.filter(isRecord)
      .map((item) => ({ label: text(item.label), url: text(item.url) }))
      .filter((item) => item.label && isHttpsUrl(item.url))
  }
  return content
}

/** Comprueba lo que llega del panel. Devuelve el contenido listo para guardar o el primer aviso. */
export function parseContent(raw: unknown): { ok: true; content: SiteContent } | { ok: false; error: string } {
  const fail = (error: string) => ({ ok: false as const, error })
  if (!isRecord(raw)) return fail('Petición no válida.')

  for (const [key, field] of Object.entries(TEXT_FIELDS)) {
    const value = text(raw[key])
    if ('required' in field && !value) return fail(`«${field.label}» no puede quedar vacío.`)
    if (value.length > field.max) return fail(`«${field.label}» admite ${field.max} caracteres como máximo.`)
  }
  const email = text(raw.email)
  if (email && !isEmail(email)) return fail('Revisa el correo de contacto: no parece válido.')

  const disciplines = list(raw.disciplines).filter(isRecord)
  if (disciplines.length > 6) return fail('El bento admite 6 disciplinas como máximo.')
  if (disciplines.some((item) => !/^[a-z0-9-]{1,80}$/.test(text(item.id)))) return fail('Petición no válida.')
  if (new Set(disciplines.map((item) => item.id)).size !== disciplines.length) return fail('Petición no válida.')
  if (disciplines.some((item) => !text(item.title) || text(item.title).length > 40 || text(item.text).length > 200)) {
    return fail('Cada disciplina necesita un nombre de hasta 40 caracteres y un texto de hasta 200.')
  }

  if (disciplines.some((item) => {
    const tools = list(item.tools).map(text).filter(Boolean)
    return tools.length > 12
  })) return fail('Cada disciplina admite 12 herramientas como máximo.')
  const wrongBrands = (value: unknown, most: number) => {
    const items = list(value)
    const ids = items.map((item) => (isRecord(item) ? text(item.id) : ''))
    return items.length > most || new Set(ids).size !== ids.length
      || ids.some((id) => !/^[a-z0-9-]{1,80}$/.test(id))
      || items.some((item) => !isRecord(item) || !text(item.name) || text(item.name).length > 40)
  }
  if (wrongBrands(raw.tools, 60)) return fail('Las herramientas pueden ser 60 como máximo, cada una con un nombre de hasta 40 caracteres.')
  if (wrongBrands(raw.teams, 40)) return fail('Los equipos pueden ser 40 como máximo, cada uno con un nombre de hasta 40 caracteres.')

  const numbersLines = list(raw.numbersLines).map(text).filter(Boolean)
  if (numbersLines.length > 4 || numbersLines.some((item) => item.length > 50)) {
    return fail('El titular de cifras admite 4 líneas como máximo, de hasta 50 caracteres con sus iconos.')
  }

  const heroWords = list(raw.heroWords).map(text).filter(Boolean)
  if (heroWords.length > 8 || heroWords.some((item) => item.length > 16)) {
    return fail('Las palabras que rotan pueden ser 8 como máximo, de hasta 16 caracteres.')
  }

  const wavePhrases = list(raw.wavePhrases).map(text).filter(Boolean)
  if (wavePhrases.length > 8 || wavePhrases.some((item) => item.length > 40)) {
    return fail('La cinta admite 8 textos como máximo, de hasta 40 caracteres.')
  }

  const statementAccents = list(raw.statementAccents).map(text).filter(Boolean)
  if (statementAccents.length > 8 || statementAccents.some((item) => item.length > 40)) {
    return fail('Las palabras destacadas de la frase pueden ser 8 como máximo, de hasta 40 caracteres.')
  }

  const talkOpen = list(raw.talkOpen).map(text).filter(Boolean)
  if (talkOpen.length > 8 || talkOpen.some((item) => item.length > 40)) {
    return fail('Las etiquetas de contacto pueden ser 8 como máximo, de hasta 40 caracteres.')
  }
  const talkGreetings = list(raw.talkGreetings).map(text).filter(Boolean)
  if (talkGreetings.length > 8 || talkGreetings.some((item) => item.length > 30)) {
    return fail('Los saludos pueden ser 8 como máximo, de hasta 30 caracteres.')
  }

  const reasons = list(raw.reasons).map(text).filter(Boolean)
  if (reasons.length === 0) return fail('El formulario necesita al menos un motivo.')
  if (reasons.length > MAX_ITEMS || reasons.some((item) => item.length > 60)) {
    return fail(`Los motivos pueden ser ${MAX_ITEMS} como máximo, de hasta 60 caracteres.`)
  }

  const sendNotes = list(raw.sendNotes).map(text).filter(Boolean)
  if (sendNotes.length > 5 || sendNotes.some((item) => item.length > 120)) {
    return fail('Las notas del envío pueden ser 5 como máximo, de hasta 120 caracteres.')
  }

  const links = list(raw.links).filter(isRecord)
  if (links.length > MAX_ITEMS) return fail(`Puedes añadir ${MAX_ITEMS} enlaces como máximo.`)
  if (links.some((item) => !text(item.label) || text(item.label).length > 40 || text(item.url).length > 500 || !isHttpsUrl(text(item.url)))) {
    return fail('Cada enlace necesita un nombre y una dirección que empiece por https://')
  }

  const content = readContent({ ...raw, reasons })
  if (/\[PENDIENTE/i.test(JSON.stringify(content))) {
    return fail('Queda un [PENDIENTE]. Déjalo vacío si aún no tienes el dato: lo vacío no se muestra.')
  }
  return { ok: true, content }
}

/** Nombre de cada elemento con hueco propio. Un hueco que no esté aquí ya no se ve en el sitio. */
export const itemNames = (content: Pick<SiteContent, 'disciplines' | 'tools' | 'teams'>): Map<string, string> => new Map([
  ...content.disciplines.map(({ id, title }) => [itemSlot('discipline', id), title] as const),
  ...content.tools.map(({ id, name }) => [itemSlot('tool', id), name] as const),
  ...content.teams.map(({ id, name }) => [itemSlot('team', id), name] as const),
])

/** Qué partes tienen contenido suficiente para mostrarse. */
export const hasAbout = (site: Site) => Boolean(site.storyTitle || site.storyText || site.images.about)
export const hasContact = (site: Site) => Boolean(site.email)
