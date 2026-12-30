# HANDOFF: estado de NORA

**Fecha del estado:** 2026-12-28
**Siguiente acción:** completar el contenido desde el panel y mejorar cada elemento del diseño ([ver los pasos](#siguiente-acción-exacta)).

## Contexto mínimo

NORA es un portafolio personal con presupuesto $0. Diez agentes, definidos mediante prompts, se reparten el trabajo. GAIA coordina y Devius aprueba. Las reglas están en [README.md](README.md) y los límites de cada agente en el [registro](docs/agents-registry.md).

## Estado por fase

| Fase | Estado | Detalle |
| --- | --- | --- |
| Fase 1 | Cerrada | Cierre indicado por Devius |
| Fase 2: catálogo de agentes | Redactada, sin pruebas reales | Hay 10 fichas con System Prompt; ningún prompt se ha probado con una tarea real |
| Fase 3: stack gratuito y arquitectura | Cerrada | [ADR-002](docs/ADR-002-stack.md), [modelo de datos](docs/data-model.md) y [arquitectura](docs/architecture.md) |
| Fase 4: construcción | Construida | Sitio, panel, subida de imágenes y contingencia, probados en local. Está en `main` |
| Fase 5: publicación | En curso | Sitio y panel funcionan en producción. Devius entró con segundo factor y publicó un proyecto de prueba con imagen. El registro de usuarios está cerrado. Falta cargar contenido real |

Los diez System Prompts están en [docs/prompts/](docs/prompts/). El [Catálogo de agentes NORA](https://claude.ai/artifact/EGSEFrLpqyd5imH4eBJ5E8), un documento externo y privado, incluye además las fichas completas y el diagrama de flujo.

## Decisiones

| Decisión | Estado | Quién la cierra |
| --- | --- | --- |
| Mantener diez agentes, sin crear un undécimo | Tomada | Devius |
| APOLO propone la curaduría y Devius aprueba | Tomada: [ADR-001](docs/ADR-001-curadoria.md) aceptado el 2026-12-27 | Devius |
| Objetivo: portafolio personal para presentar habilidades y proyectos | Tomada el 2026-12-27 | Devius |
| Público del portafolio | `[PENDIENTE]` | Devius |
| Proyectos que se mostrarán | `[PENDIENTE]` | Devius, con la propuesta de APOLO |
| Hosting en Vercel; datos, login e imágenes en Supabase | Tomada el 2026-12-27 | Devius |
| Panel de control con login y subida de imágenes comprimidas | Tomada el 2026-12-27 | Devius |
| MINERVA y POSEIDÓN activos en el MVP | Tomada el 2026-12-27 | Devius |
| Detalles de [ADR-002](docs/ADR-002-stack.md): Next.js, segundo factor obligatorio, bucket público y contingencia | Tomada: aceptado el 2026-12-27 | Devius |
| Eliminar el cron anti-pausa y replantearlo más adelante | Tomada el 2026-12-27 | Devius |
| Un solo entorno publicado: `main` va directo a producción | Tomada el 2026-12-27 | Devius |
| Base visual: Ubuntu, paleta propia sobre fondo negro, detalles azules y Tailwind en todo el proyecto | Tomada el 2026-12-27 | Devius |
| Composición del sitio: menú de cristal, transición con la D, frase, bento, carrusel y formulario por pasos | Tomada: Devius aprobó el prototipo. Se mejora elemento por elemento | Devius |
| Todo el contenido se administra desde el panel | Tomada: `/admin/contenido` para lo general y una ficha por proyecto | Devius |
| Transición entre páginas con el video de Devius, administrable en `/admin/contenido?seccion=transicion` | Tomada el 2026-12-30: 1,25 s de video como mínimo y a la mitad del ancho de la pantalla | Devius |
| Dominio | `[PENDIENTE]` | Devius, con la propuesta de ÉTER |
| Forma de contacto | Tomada el 2026-12-30: correo a la vista, con botón de copiar, y formulario por pasos que guarda la respuesta en `/admin/mensajes`. El aviso por correo espera la clave de Resend de Devius | Devius |
| Dónde se ejecutan los agentes | `[PENDIENTE]` | Devius |
| Métricas de éxito | `[PENDIENTE]` | Devius |

## Bloqueos y riesgos

- **A tener en cuenta:** el repositorio es público. Cualquiera podrá leer estos documentos.
- **Falta para los textos definitivos:** el público y la presentación de Devius.
- **Riesgo:** Vercel Hobby solo admite uso personal o no comercial. El objetivo actual encaja; ofrecer servicios en el sitio obligaría a revisarlo.
- **Riesgo:** sin cron, es probable que Supabase se pause tras una semana de poca actividad. Se reanuda a mano; el plan está en ADR-002.
- **Bloquea la curaduría:** falta la lista de proyectos candidatos y la evidencia de cada uno.
- **Riesgo:** los prompts no se han probado. La primera tarea real puede obligar a ajustarlos.
- **Riesgo:** los prompts están en `docs/prompts/` y en el catálogo externo, y pueden divergir. Si no coinciden, manda la versión de `docs/prompts/`.

## Siguiente acción exacta

1. Devius completa en `/admin/contenido` las dos imágenes de la portada, su titular, presentación, historia, foto, correo y enlaces. Lo vacío no se muestra.
2. Devius carga los primeros proyectos, les asigna disciplina y retira el proyecto de prueba.
3. Con proyectos reales publicados, generar la copia de contingencia con `npm run snapshot` y subirla.

## Cómo mantener este archivo

Actualízalo al cerrar cada fase o al dejar el trabajo a medias. Cambia la fecha, el estado, las decisiones, los bloqueos y la siguiente acción. El historial queda en Git, así que aquí solo va el estado vigente.
