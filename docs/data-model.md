# Modelo de datos inicial

**Responsable:** POSEIDÓN · **Alcance:** `[MVP]` · **Decisión:** [ADR-002](ADR-002-stack.md)

La definición ejecutable está en la [migración inicial](../supabase/migrations/20261228000000_esquema_inicial.sql). Si este documento y la migración no coinciden, manda la migración.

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

### `private.admins`

Cuentas que pueden usar el panel. No se expone por la API: solo se modifica desde el editor SQL de Supabase.

## Galería según la cantidad

La disposición se calcula al mostrar la página y **no se guarda**. Así no puede contradecir la cantidad real de imágenes.

| Imágenes | Disposición propuesta |
| --- | --- |
| 0 | Página de solo texto |
| 1 | Imagen destacada a todo el ancho |
| 2 | Dos columnas; una en móvil |
| 3 o 4 | Una principal y el resto en cuadrícula |
| 5 o más | Cuadrícula con visor ampliado |

DEMÉTER define el aspecto final y ARTEMISA, el uso con teclado y lector de pantalla. No hay un máximo de imágenes por proyecto; el límite real es 1 GB en total.

## Quién puede hacer qué

| Acción | Visitante | Cuenta no autorizada | Devius sin segundo factor | Devius con segundo factor |
| --- | --- | --- | --- | --- |
| Leer lo publicado | Sí | No por la API con sesión | No por la API con sesión | Sí |
| Leer borradores y datos internos | No | No | No | Sí |
| Crear, editar o borrar | No | No | No | Sí |
| Listar, subir o borrar archivos | No | No | No | Sí |
| Cambiar administradores | No | No | No | No, solo desde Supabase |

El sitio público lee siempre como visitante, aunque haya una sesión abierta. Debe pedir columnas concretas: `select *` sobre `projects` falla para un visitante porque `permission_confirmed` está protegido.

## Reglas para publicar

La base de datos rechaza la publicación si falta el permiso, falta un campo obligatorio, queda un `[PENDIENTE]` visible o una imagen no tiene texto alternativo. También impide que un proyecto publicado pierda esas condiciones al editarlo. Son las reglas de [ADR-001](ADR-001-curadoria.md) que se pueden comprobar automáticamente; que los datos sean ciertos lo confirma Devius.

## Guardado desde el panel

`save_project` guarda la ficha, los datos extra y el orden de las imágenes en una sola transacción. Si una regla falla, no cambia nada. Se ejecuta con los permisos de quien la llama, así que RLS sigue vigente.

## Pruebas y reversión

La migración y las [37 pruebas de permisos y reglas](../supabase/tests/database/rls.test.sql) se ejecutaron el 2026-12-27 en un Supabase local completo, y pasaron todas. Se repiten en cada cambio desde GitHub Actions.

La [reversión](../supabase/rollback/20261228000000_esquema_inicial.down.sql) borra todos los proyectos. Requiere un respaldo previo y la aprobación de Devius.
