# Modelo de datos inicial

**Responsable:** POSEIDÓN · **Alcance:** `[MVP]` · **Decisión:** [ADR-002](ADR-002-stack.md)

La definición ejecutable está en la [migración inicial](../supabase/migrations/20261228000000_esquema_inicial.sql) y en la del [contenido del sitio](../supabase/migrations/20261228040843_contenido_del_sitio.sql). Si este documento y las migraciones no coinciden, mandan las migraciones.

## Relaciones

```mermaid
erDiagram
    projects ||--o{ project_metadata : "datos extra"
    projects ||--o{ project_images : "galeria"
    auth_users ||--o| admins : "autoriza"
```

## Tablas

### `projects`

| Campo | Uso | Regla |
| --- | --- | --- |
| `slug` | Dirección `/proyectos/[slug]` | Único, en minúsculas y con guiones |
| `title`, `summary` | Título y texto de la tarjeta | Hasta 120 y 300 caracteres |
| `problem`, `role`, `solution` | Ficha de ADR-001 | Obligatorios para publicar |
| `outcome` | Resultado confirmado | Opcional: se deja vacío si no hay evidencia |
| `technologies` | Lista de tecnologías | Puede estar vacía |
| `tagline` | Tipo de proyecto, como «Identidad de marca» | Opcional, hasta 80 caracteres. Vacío muestra la disciplina |
| `highlights` | Claves de la solución: lista de `title` y `text` | Hasta 8; 50 y 220 caracteres en el panel |
| `gallery_style` | Cómo se ve la galería: `carousel` o `mosaic` | `carousel` por defecto |
| `is_sample` | Proyecto de ejemplo | El sitio lo rotula «Ejemplo», dibuja láminas si no tiene imágenes y no lo muestra a los buscadores |
| `discipline` | Disciplina del bento a la que pertenece | Opcional. Si esa disciplina se borra, el proyecto queda sin categoría |
| `started_on`, `ended_on` | Fechas | El fin no puede ser anterior al inicio |
| `status` | `draft`, `published` o `archived` | Solo `published` es visible |
| `is_featured`, `sort_order` | Destacado y posición | Los decide Devius |
| `permission_confirmed` | Permiso para publicar | Obligatorio para publicar. No es visible en el sitio |
| `published_at`, `created_at`, `updated_at` | Fechas del sistema | `published_at` y `updated_at` son automáticas |

### `project_metadata`

Datos extra que varían por proyecto, como cliente, duración o demo. Cada uno tiene `label`, `value`, `kind` (`text` o `link`), `is_public` y `sort_order`. No se repite una etiqueta en el mismo proyecto. Los enlaces deben empezar por `https://`.

### `project_images`

| Campo | Uso | Regla |
| --- | --- | --- |
| `storage_path` | `<id del proyecto>/<id aleatorio>.<extensión>` | Única y del mismo proyecto. Se guarda la ruta, no la URL |
| `alt_text` | Texto alternativo | Opcional en borrador, obligatorio para publicar |
| `caption` | Pie de foto | Opcional |
| `width`, `height` | Tamaño real | Reservan el espacio y evitan saltos al cargar |
| `mime_type`, `byte_size` | Formato y peso | WebP, AVIF, JPEG o PNG; hasta 2 MB |
| `is_cover` | Portada | Una por proyecto como máximo. Si no hay, se usa la primera |
| `sort_order` | Posición en la galería | La decide Devius |

### `site_content`

Una sola fila con todo lo que no pertenece a un proyecto. Se edita en `/admin/contenido`.

| Campo | Uso | Regla |
| --- | --- | --- |
| `content` | Textos, bento, enlaces, menú y formulario, en JSON | La forma y los límites están en [`src/lib/site.ts`](../src/lib/site.ts). No admite `[PENDIENTE` |
| `photo_*` | Sin uso desde el 2026-12-29 | La foto pasó a `site_images`. Se pueden retirar en una migración futura |

Todo lo guardado es público al instante; no hay borradores. Un dato vacío no se muestra: sin título, historia ni foto no aparece «Sobre mí», y sin correo no aparecen los botones, la página ni el formulario de contacto; la sección final sigue visible con el oficio en lugar del correo. Mientras no se guarde nada, el sitio usa los textos iniciales del código. Los visitantes solo leen y nadie puede crear ni borrar la fila desde la API.

En ese JSON, `tools` es la biblioteca de herramientas y `disciplines[].tools` guarda sus identificadores. `tools[].band` decide cuáles salen en la cinta de tecnologías. `teams` son los equipos. En ambas listas, `color` conserva los colores del logo; si no, toma el color del sitio. Lo guardado antes de la biblioteca (solo nombres) se convierte al leerlo.

### `site_images`

Imágenes generales del sitio, una por hueco del diseño. También se cambian en `/admin/contenido`. La imagen de una tarjeta, herramienta o equipo se borra cuando se guarda el contenido sin ese elemento. Los logos SVG se convierten a WebP o PNG en el navegador antes de subirlos.

| Campo | Uso | Regla |
| --- | --- | --- |
| `slot` | Hueco: `hero-main` y `hero-second` (portada), `about` (foto de «Sobre mí»), `numbers-object` (objeto de las cifras), `discipline-<id>` (imagen de cada tarjeta), `tool-<id>` (logo de cada herramienta), `team-<id>` (logo de cada equipo), `statement-1` a `statement-8` (iconos de la frase) o `menu-head`, `menu-eyes`, `menu-pupils`, `menu-front`, `menu-body` y `menu-lids` (capas del personaje del menú), o `talk-body`, `talk-arm` y `talk-face` (capas del personaje que saluda en la sección final) | Una imagen por hueco |
| `path`, `width`, `height` | Archivo en la carpeta propia del sitio y sus medidas | Al cambiarla se borra la anterior |
| `alt` | Texto alternativo | Obligatorio en la foto; vacío en la portada si la imagen es decorativa y siempre vacío en los iconos |

Sin imágenes de portada, el sitio dibuja dos figuras propias con la D (`src/components/site/hero-figures.tsx`). Sin iconos subidos, la frase usa seis dibujos propios (`src/components/site/statement-figures.tsx`). Sin `menu-head`, el menú muestra un personaje propio (`src/lib/character-sample.ts`); el movimiento está en `src/components/site/character-engine.ts` y deduce de las imágenes dónde están la cara y los ojos. Sin `talk-body`, la sección final muestra el personaje del menú; el brazo gira sobre su extremo inferior, que se deduce de la imagen (`src/lib/talk.ts`).

### `contact_messages`

Respuestas del formulario de contacto. Son datos personales: solo los ve el panel.

| Campo | Uso | Regla |
| --- | --- | --- |
| `reason`, `topics` | Motivo y temas elegidos | Hasta 60 caracteres el motivo y 12 temas |
| `name`, `email`, `message` | Quién escribe y qué cuenta | 100, 200 y 2.000 caracteres. El mensaje es opcional |
| `phone` | Teléfono o WhatsApp | Opcional. Con el código del país (`+57…`), de 7 a 15 cifras |
| `status` | `new`, `pending`, `contacted` o `archived` | Es lo único que se puede cambiar |

Un visitante solo puede llamar a `send_contact_message`: no lee la tabla ni escribe en ella directamente. La función admite 3 mensajes por hora y correo, y 80 al día en total. Los límites de tamaño se repiten en `src/lib/contact.ts`: si cambian, cambiar ambos.

### `private.admins`

Cuentas que pueden usar el panel. No se expone por la API: solo se modifica desde el editor SQL de Supabase.

## Galería de la ficha

La portada abre la ficha a todo el ancho y las demás imágenes forman la galería, en el orden del panel. Con una sola imagen no hay galería. Devius elige el estilo en cada proyecto:

| Estilo | Disposición |
| --- | --- |
| `carousel` | De lado a lado, todas con la misma altura y su proporción real. Con tres o más no tiene principio ni fin |
| `mosaic` | Todas a la vista, en filas que se ajustan a cada proporción sin recortarlas (`src/lib/images/layout.ts`) |

En ambos, cada imagen se amplía en un visor que se maneja con teclado. No hay un máximo de imágenes por proyecto; el límite real es 1 GB en total. Un proyecto de ejemplo sin imágenes usa láminas dibujadas en código (`src/lib/plates.ts`), que desaparecen al subir la primera.

## Quién puede hacer qué

| Acción | Visitante | Cuenta no autorizada | Devius sin segundo factor | Devius con segundo factor |
| --- | --- | --- | --- | --- |
| Leer lo publicado | Sí | No por la API con sesión | No por la API con sesión | Sí |
| Leer borradores y datos internos | No | No | No | Sí |
| Enviar un mensaje de contacto | Sí | No | No | No |
| Leer, clasificar o borrar mensajes | No | No | No | Sí |
| Crear, editar o borrar | No | No | No | Sí |
| Listar, subir o borrar archivos | No | No | No | Sí |
| Cambiar administradores | No | No | No | No, solo desde Supabase |

El sitio público lee siempre como visitante, aunque haya una sesión abierta. Debe pedir columnas concretas: `select *` sobre `projects` falla para un visitante porque `permission_confirmed` está protegido.

## Reglas para publicar

La base de datos rechaza la publicación si falta el permiso, falta un campo obligatorio, queda un `[PENDIENTE]` visible o una imagen no tiene texto alternativo. También impide que un proyecto publicado pierda esas condiciones al editarlo. Son las reglas de [ADR-001](ADR-001-curadoria.md) que se pueden comprobar automáticamente; que los datos sean ciertos lo confirma Devius.

## Guardado desde el panel

`save_project` guarda la ficha, los datos extra y el orden de las imágenes en una sola transacción. Si una regla falla, no cambia nada. Un campo que no se envía conserva su valor. Se ejecuta con los permisos de quien la llama, así que RLS sigue vigente.

## Pruebas y reversión

Las [92 pruebas de permisos y reglas](../supabase/tests/database/rls.test.sql) se ejecutan en un Supabase completo en cada cambio desde GitHub Actions.

La [reversión](../supabase/rollback/20261228000000_esquema_inicial.down.sql) borra todos los proyectos. La del [contenido del sitio](../supabase/rollback/20261228040843_contenido_del_sitio.down.sql) borra los textos generales y conserva los proyectos. La de los [mensajes](../supabase/rollback/20261230041423_mensajes_de_contacto.down.sql) borra todas las respuestas recibidas. Todas requieren un respaldo previo y la aprobación de Devius.
