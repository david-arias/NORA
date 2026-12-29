// Secciones de /admin/contenido. Las comparten el menú lateral, el buscador y el editor.
export const CONTENT_SECTIONS = [
  { id: 'general', label: 'General', hint: 'Tu nombre y los textos para buscadores.', find: 'nombre público descripción buscadores google título proyectos' },
  { id: 'menu', label: 'Menú', hint: 'Los enlaces y el personaje que sigue al cursor.', find: 'menú principal enlaces inicio navegación personaje cabeza ojos pupilas párpados cuerpo mouse ubicación' },
  { id: 'portada', label: 'Portada', hint: 'Lo primero que se ve: titular, imágenes y frase.', find: 'home titular oficio palabras rotan presentación botón sello giratorio imagen principal secundaria cinta frase animada iconos palabras destacadas' },
  { id: 'sobre-mi', label: 'Sobre mí', hint: 'Tu historia y tu foto. La sección aparece cuando hay una de las dos.', find: 'historia foto biografía about' },
  { id: 'bento', label: 'Disciplinas', hint: 'Las tarjetas del bento. También ordenan los filtros de proyectos y las opciones del formulario.', find: 'bento diseño gráfico ux ui frontend tarjetas ilustración' },
  { id: 'contacto', label: 'Contacto', hint: 'Cómo te escriben y dónde más te encuentran.', find: 'correo email disponibilidad redes enlaces linkedin instagram github' },
  { id: 'formulario', label: 'Formulario', hint: 'Las preguntas del formulario de contacto, paso a paso.', find: 'motivos preguntas asunto correo revisión' },
] as const

export type SectionId = (typeof CONTENT_SECTIONS)[number]['id']

export const sectionHref = (id: SectionId) => `/admin/contenido?seccion=${id}`
export const readSection = (value: string | null): SectionId =>
  CONTENT_SECTIONS.find((section) => section.id === value)?.id ?? 'general'
