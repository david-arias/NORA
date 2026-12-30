# Arquitectura, rutas y subida de imágenes

**Responsables:** HEFESTO, DEMÉTER y ÉTER · **Alcance:** `[MVP]` · **Decisión:** [ADR-002](ADR-002-stack.md)

La aplicación está construida y probada en local. Falta crear los proyectos de Supabase y Vercel: ver [puesta en marcha](deployment.md).

## Rutas

| Ruta | Acceso | Generación | Contenido |
| --- | --- | --- | --- |
| `/` | Público | En caché | Presentación y proyectos destacados |
| `/proyectos` | Público | En caché | Proyectos publicados |
| `/proyectos/[slug]` | Público | En caché | Ficha, datos extra y galería. 404 si no está publicado |
| `/login` | Público | Dinámica | Correo y contraseña. Sin opción de registro |
| `/login/mfa` | Sesión iniciada | Dinámica | Alta del segundo factor y código de acceso |
| `/admin` | Administrador | Dinámica | Resumen: cifras reales, lo que falta por completar y últimas ediciones |
| `/admin/proyectos` | Administrador | Dinámica | Tarjetas de proyectos, con filtro por estado |
| `/admin/contenido` | Administrador | Dinámica | Textos generales, imágenes de la portada, foto, bento, contacto, formulario y menú. Un apartado cada vez, según `?seccion=` |
| `/admin/media` | Administrador | Dinámica | Todas las imágenes subidas, dónde se usan y borrado con aviso |
| `/admin/mensajes` | Administrador | Dinámica | Respuestas del formulario: estados, responder y borrar. También el estado del aviso por correo |
| `/admin/proyectos/nuevo` | Administrador | Dinámica | Crear un borrador |
| `/admin/proyectos/[id]` | Administrador | Dinámica | Ficha, datos extra, imágenes y publicación |
| `/admin/proyectos/[id]/vista-previa` | Administrador | Dinámica | Último guardado con el aspecto del sitio |

Todas las páginas públicas, salvo `/contacto`, terminan con la sección «¿Hablamos?» (`src/components/site/talk.tsx`), que hace de pie. La página pública `/contacto` existe solo si hay un correo guardado, y «sobre mí» es una sección de la portada que aparece cuando tiene título, texto o foto; le siguen las cifras, los equipos, las tarjetas de disciplinas y la cinta de tecnologías, cada parte solo si tiene contenido.

El formulario de `/contacto` envía a una acción del servidor (`src/app/(public)/contacto/actions.ts`), que guarda la respuesta en Supabase y, si existe `RESEND_API_KEY`, avisa por correo después de contestar al visitante (`src/lib/notify.ts`). El diseño de ese correo está en `src/lib/contact-email.ts`, con los colores de `globals.css` escritos a mano: si cambia la paleta, cambiar ambos. Si el envío falla, se ofrece escribir desde el correo propio.

## Carpetas

```text
NORA/
├── .github/workflows/ci.yml      # tipos, lint, pruebas y build
├── docs/
├── fallback/content.json         # copia de lo publicado
├── public/fallback/              # imágenes de esa copia
├── scripts/snapshot.ts           # genera la copia
├── src/
│   ├── app/
│   │   ├── (public)/             # layout del sitio público
│   │   │   ├── page.tsx
│   │   │   └── proyectos/
│   │   │       ├── page.tsx
│   │   │       └── [slug]/page.tsx
│   │   ├── login/
│   │   │   ├── page.tsx
│   │   │   ├── actions.ts
│   │   │   └── mfa/page.tsx
│   │   └── admin/
│   │       ├── layout.tsx
│   │       ├── page.tsx
│   │       ├── actions.ts
│   │       └── proyectos/
│   │           ├── nuevo/page.tsx
│   │           └── [id]/page.tsx
│   ├── components/
│   │   ├── gallery/              # disposiciones según la cantidad
│   │   ├── site/                 # tarjetas y ficha de proyecto
│   │   └── admin/                # formularios y subida
│   ├── lib/
│   │   ├── auth.ts               # requireAdmin()
│   │   ├── content/              # lee de Supabase o de la copia
│   │   ├── images/               # validación y disposición
│   │   └── supabase/             # cliente público y cliente con sesión
│   └── proxy.ts                  # renueva la sesión en /login y /admin
├── supabase/
│   ├── migrations/
│   ├── rollback/
│   └── tests/database/
├── tests/                        # pruebas del código
├── .env.example
└── next.config.ts                # CSP, cabeceras y dominios de imagen
```

| Responsable | Carpetas |
| --- | --- |
| HEFESTO | `src/app`, `src/lib`, `scripts` y `.github/workflows` |
| DEMÉTER | `src/components` y estilos |
| POSEIDÓN | `supabase/migrations` y `supabase/rollback` |
| HADES | `supabase/tests` y las pruebas de la aplicación |
| ÉTER | Las cabeceras de `next.config.ts` |

## Acceso al panel

1. Devius entra en `/login` con correo y contraseña.
2. `/login/mfa` pide el código. La primera vez permite mostrar el QR de alta.
3. `requireAdmin()` valida la sesión con `getClaims()` y llama a la base de datos para confirmar la autorización.
4. Cada página de `/admin` y cada acción del servidor llaman a `requireAdmin()`. No basta con hacerlo en `layout.tsx`, porque las acciones se pueden invocar directamente.
5. RLS vuelve a comprobarlo en cada consulta. Si el código falla, la base de datos sigue cerrada.

## Subida de imágenes

El archivo va del navegador a Supabase sin pasar por las funciones de Vercel.

```mermaid
sequenceDiagram
    actor D as Devius
    participant P as Panel
    participant S as Servidor Next.js
    participant A as Supabase Storage
    participant B as Postgres
    D->>P: Elige imágenes ya comprimidas
    P->>P: Comprueba formato y peso
    P->>S: Pide permiso de subida
    S->>S: requireAdmin y ruta aleatoria
    S->>A: Crea URL firmada
    S-->>P: Ruta y token
    P->>A: Sube el archivo
    P->>S: Confirma la subida
    S->>A: Lee el archivo real
    alt Es una imagen válida
        S->>B: Guarda ruta, tamaño y orden
        S-->>P: Muestra la imagen
    else No es válida
        S->>A: Borra el archivo
        S-->>P: Explica el error
    end
```

- **Compresión:** la hace Devius antes de subir. Se recomienda WebP o AVIF por debajo de 500 KB; el máximo es 2 MB. El panel rechaza lo que supere el límite y no lo comprime.
- **Orden y portada:** se cambian en el panel, también con teclado.
- **Reemplazo:** se sube una imagen nueva y se borra la anterior. Así la caché nunca muestra la versión vieja.
- **Borrado:** primero se elimina el archivo y después su registro. Una copia puede seguir un tiempo en caché.
- **Subidas a medias:** la URL firmada vale 2 horas. El panel ofrece borrar los archivos sin registro.

## Publicación de cambios

Al guardar un proyecto publicado, el servidor llama a `revalidatePath` para `/`, `/proyectos` y su ficha. Si cambia el `slug`, también para la dirección anterior, que pasa a devolver 404. La siguiente visita genera la página nueva. No se usa renovación por tiempo, así que una visita normal no consulta la base de datos.

## Entornos

| Entorno | Datos | Uso |
| --- | --- | --- |
| Local | Supabase local con datos ficticios | Desarrollo y pruebas |
| Producción | Proyecto de Supabase | Sitio y panel reales. Cada cambio en `main` se publica aquí |

No hay entorno intermedio, por decisión de Devius (2026-12-27). Los borradores del panel permiten preparar un proyecto sin mostrarlo.

## Orden de construcción propuesto

1. Repositorio, aplicación base y CI.
2. Proyecto de Supabase, migración y pruebas.
3. Login, segundo factor y `/admin` protegido.
4. Ficha de proyecto, datos extra e imágenes.
5. Sitio público y galerías.
6. Copia de contingencia y simulacro de pausa.
7. Revisión de MINERVA y veredicto de HADES antes de publicar.
