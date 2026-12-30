// Secciones de /admin/contenido. Las comparten el menú lateral, el buscador y el editor.
export const CONTENT_SECTIONS = [
  { id: 'general', label: 'General', hint: 'Tu nombre y los textos para buscadores.', find: 'nombre público descripción buscadores google' },
  { id: 'menu', label: 'Menú', hint: 'Los enlaces y el personaje que sigue al cursor.', find: 'menú principal enlaces inicio navegación personaje cabeza ojos pupilas párpados cuerpo mouse ubicación' },
  { id: 'transicion', label: 'Transición', hint: 'El loader: lo que se ve al pasar de una página a otra.', find: 'loader cargando carga video animación cortina barra gato correr entre páginas color duración' },
  { id: 'portada', label: 'Portada', hint: 'Lo primero que se ve: titular, imágenes y frase.', find: 'home titular oficio palabras rotan presentación botón sello giratorio imagen principal secundaria cinta frase animada iconos palabras destacadas' },
  { id: 'sobre-mi', label: 'Sobre mí', hint: 'Tu historia, tus cifras y los equipos con los que has trabajado. Lo que dejes vacío no se muestra.', find: 'historia foto biografía about cifras años números objeto flotante equipos clientes empresas logos iconos' },
  { id: 'bento', label: 'Lo que hago', hint: 'Las tarjetas de tus disciplinas, con su imagen y sus herramientas. También ordenan los filtros de proyectos y las opciones del formulario.', find: 'bento disciplinas diseño gráfico ux ui frontend tarjetas imagen personaje herramientas icono' },
  { id: 'herramientas', label: 'Herramientas', hint: 'Tu biblioteca de herramientas y tecnologías, con sus logos. De aquí se eligen las de cada tarjeta y las de la cinta.', find: 'tecnologías logos logotipos stack cinta software programas iconos' },
  { id: 'proyectos', label: 'Textos de proyectos', hint: 'Los títulos de la sección y de la ficha. Cada proyecto se edita en su propia página.', find: 'mis proyectos títulos ficha detalle galería problema solución resultado siguiente relacionados' },
  { id: 'contacto', label: 'Contacto', hint: 'La sección final del sitio: cómo te escriben, dónde más te encuentran y el personaje que saluda.', find: 'hablamos talk personaje saludo saluda brazo globo etiquetas abierto a copiar pie correo email disponibilidad redes enlaces linkedin instagram github' },
  { id: 'formulario', label: 'Formulario', hint: 'Las preguntas del formulario de contacto, paso a paso.', find: 'motivos preguntas asunto correo revisión enviar notas gracias mensaje enviado aviso' },
] as const

export type SectionId = (typeof CONTENT_SECTIONS)[number]['id']

export const sectionHref = (id: SectionId) => `/admin/contenido?seccion=${id}`
export const readSection = (value: string | null): SectionId =>
  CONTENT_SECTIONS.find((section) => section.id === value)?.id ?? 'general'
