# ADR-002: Stack, autenticación, imágenes y pausas de Supabase

- **Estado:** Aceptado
- **Fecha:** 2026-12-27
- **Decide:** Devius
- **Redacta:** APOLO, con las propuestas de HEFESTO, ÉTER, MINERVA y POSEIDÓN
- **Fecha de aceptación:** 2026-12-27

Documentos relacionados: [modelo de datos](data-model.md) y [arquitectura](architecture.md).

## Contexto

Devius quiere administrar los proyectos desde un panel con login, sin editar código ni volver a publicar. Eso exige una base de datos, sesiones y almacenamiento de archivos, y descarta el sitio estático sin cuentas que se había propuesto al cerrar la Fase 2. El presupuesto sigue siendo $0.

## Decisión

| Pieza | Elección `[MVP]` |
| --- | --- |
| Sitio y panel | Next.js 16 (App Router) con TypeScript, en Vercel Hobby |
| Datos | Supabase Postgres con Row Level Security (RLS) |
| Acceso al panel | Supabase Auth: correo, contraseña y segundo factor (TOTP) |
| Imágenes | Supabase Storage, bucket público `project-images` |
| Páginas públicas | Generadas y guardadas en caché; se renuevan cuando Devius guarda en el panel |
| Actividad de la base de datos | Vercel Cron Jobs y, como segunda vía, GitHub Actions |
| Contingencia | Copia de lo publicado dentro del repositorio |

Next.js es la propuesta de HEFESTO: reúne en un solo proyecto las páginas públicas en caché, el panel y las operaciones de servidor.

### Alternativas consideradas

| Alternativa | A favor | Motivo para no elegirla |
| --- | --- | --- |
| Cloudflare Workers + D1 + R2 | 10 GB de archivos y tráfico de salida de R2 gratis | D1 no incluye autenticación: habría que montar y mantener el login aparte |
| Vercel + Neon | Neon suspende el cómputo a los 5 minutos y lo reactiva solo, así que no hay pausa semanal. Su plan gratuito anuncia también autenticación y 5 GB de archivos | Es la alternativa más cercana. Supabase es la elección de Devius y reúne base de datos, sesiones y archivos con las mismas reglas RLS. **Es la salida recomendada si las pausas resultan un problema** |
| Firebase | Autenticación, datos y archivos juntos | Cloud Storage exige el plan de pago por uso Blaze |
| Sitio estático con archivos en el repositorio | Sin base de datos ni pausas | No permite administrar desde un panel |

### Límites de los planes gratuitos

Consultados el 2026-12-27 en la documentación oficial. Hay que volver a comprobarlos antes de publicar.

| Servicio | Límite | Efecto en NORA |
| --- | --- | --- |
| Supabase | 500 MB de base de datos | Holgado para texto |
| Supabase | 1 GB de archivos | Unas 500 imágenes si todas pesaran el máximo de 2 MB |
| Supabase | 5 GB de tráfico al mes, más 5 GB servidos desde caché | Conviene que las imágenes pesen poco |
| Supabase | Pausa tras una semana de poca actividad | Ver [Estrategia anti-pausa](#estrategia-anti-pausa) |
| Supabase | Sin copias de seguridad automáticas | Hay que exportar los datos |
| Supabase | 2 proyectos activos | Basta con uno de producción; el desarrollo se hace en local |
| Vercel Hobby | 100 GB de transferencia, 1 millón de invocaciones y 5.000 transformaciones de imagen al mes | Limitar los tamaños de imagen que se generan |
| Vercel Hobby | Solo uso personal o no comercial | Ver el riesgo 1 |
| Vercel Hobby | Sin colaboración en repositorios privados | Ver el riesgo 2 |

## Seguridad (MINERVA)

### Qué está expuesto

El sitio público, `/login`, `/admin`, la API de datos de Supabase, el bucket de imágenes y `/api/keep-alive`. No hay registro de usuarios ni formularios para visitantes. El contacto sigue `[PENDIENTE]`.

### Claves

| Variable | Dónde vive | Privilegio |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Navegador y servidor | Pública |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Navegador y servidor | Pública: solo alcanza lo que permite RLS |
| `CRON_SECRET` | Vercel y secretos de GitHub Actions | Solo activa la comprobación de actividad |
| `SUPABASE_DB_URL` | Solo el equipo de Devius, para respaldos | **Elevado:** acceso completo a la base de datos |

**El MVP no usa la clave secreta de Supabase** (`sb_secret_…`), que se salta RLS. El panel actúa con la sesión de Devius y el cron lee con la clave pública. Así, una filtración en Vercel no entrega el control de los datos. Si una función futura la necesitara, nunca llevaría el prefijo `NEXT_PUBLIC_` y requeriría un nuevo ADR.

Se usan las claves nuevas porque Supabase retirará `anon` y `service_role` a principios de 2027.

### Hallazgos

| Severidad | Riesgo | Control | Responsable |
| --- | --- | --- | --- |
| Alta | Una tabla sin RLS queda legible o editable con la clave pública | RLS en todas las tablas, permisos explícitos y [pruebas automáticas](../supabase/tests/database/rls.test.sql) | POSEIDÓN, HADES |
| Alta | Alguien crea una cuenta y entra al panel | Registro desactivado en Supabase Auth. Además, tener sesión no basta: la cuenta debe estar en `private.admins` | ÉTER, POSEIDÓN |
| Alta | Robo de la contraseña | Segundo factor TOTP obligatorio, exigido por la base de datos y no solo por la pantalla. Es gratuito en Supabase | HEFESTO |
| Alta | El panel confía en una cookie manipulada | Cada página y cada acción del panel valida la sesión en el servidor con `getClaims()`. `proxy.ts` solo renueva la sesión y redirige; no es la barrera de seguridad | HEFESTO |
| Media | Subida de un archivo que no es una imagen | Bucket limitado a WebP, AVIF, JPEG y PNG de hasta 2 MB. El servidor lee el contenido real antes de registrar la imagen y borra lo que no sea válido. SVG no se admite porque puede contener código | HEFESTO |
| Media | Un enlace malicioso en los datos extra | La base de datos solo acepta enlaces `https://`. Los textos se muestran como texto, nunca como HTML | POSEIDÓN, DEMÉTER |
| Media | Una imagen de un borrador se ve si alguien obtiene su URL | Las rutas son aleatorias y no se pueden listar, pero el bucket es público. **No subas imágenes sin permiso de publicación, tampoco en borradores** | Devius |
| Media | Datos internos visibles en la API | El visitante no recibe permiso sobre `permission_confirmed` ni ve los datos extra marcados como privados | POSEIDÓN |
| Baja | Llamadas ajenas a `/api/keep-alive` | Exige `CRON_SECRET`, rechaza la petición si falta la variable y solo devuelve `ok` | HEFESTO |
| Baja | Scripts externos | CSP limitada al propio sitio y al dominio de Supabase para imágenes y subidas; `/admin` no se puede incrustar ni indexar | ÉTER |

**Bloquean la publicación:** los cuatro hallazgos de severidad alta.

**Orden de alta de Devius:** crear su usuario en el panel de Supabase, desactivar el registro, añadir su identificador a `private.admins` y activar el segundo factor de inmediato. Si pierde el teléfono, puede quitar el factor desde el panel de Supabase.

## Estrategia anti-pausa

### Evaluación

Supabase no publica un umbral exacto. Indica que «unas pocas» peticiones diarias a la base de datos suelen bastar y avisa por correo aproximadamente una semana antes de pausar. Por tanto, **el cron reduce la probabilidad de pausa, pero no la elimina**.

| Opción | Límite gratuito | Decisión |
| --- | --- | --- |
| Vercel Cron Jobs | Cada tarea corre una vez al día, con hasta 100 tareas por proyecto. No reintenta | `[MVP]` Vía principal, con tres tareas diarias |
| GitHub Actions | Puede retrasarse. En repositorios públicos se desactiva tras 60 días sin actividad | `[MVP]` Segunda vía. Una ejecución fallida se puede notificar por correo |
| Vercel Schedules | Cada 15 minutos como máximo, en beta | `[REFERENCIA]` Vercel califica los Cron Jobs de función heredada y los migrará a Schedules. Cambiar cuando salga de beta |

### Diseño

La ruta hace tres lecturas mínimas y responde 503 si alguna falla. No escribe nada, así que repetirla no tiene efectos.

```ts
// src/app/api/keep-alive/route.ts
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  )
  const results = await Promise.all(
    ['projects', 'project_metadata', 'project_images'].map((table) =>
      supabase.from(table).select('id').limit(1).abortSignal(AbortSignal.timeout(10_000)),
    ),
  )
  const ok = results.every(({ error }) => !error)
  return Response.json({ ok }, { status: ok ? 200 : 503 })
}
```

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "crons": [
    { "path": "/api/keep-alive", "schedule": "0 5 * * *" },
    { "path": "/api/keep-alive", "schedule": "0 13 * * *" },
    { "path": "/api/keep-alive", "schedule": "0 21 * * *" }
  ]
}
```

Los horarios están en UTC: medianoche, 8:00 y 16:00 en Bogotá, dentro de la hora indicada.

```yaml
# .github/workflows/keep-alive.yml
name: keep-alive
on:
  schedule:
    - cron: '17 9,17 * * *'
  workflow_dispatch:
permissions: {}
jobs:
  ping:
    if: vars.SITE_URL != ''
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - run: curl --fail --silent --show-error --max-time 30 --retry 2 -H "Authorization: Bearer $CRON_SECRET" "$SITE_URL/api/keep-alive"
        env:
          CRON_SECRET: ${{ secrets.CRON_SECRET }}
          SITE_URL: ${{ vars.SITE_URL }}
```

La ruta se probó con un Supabase local: 401 sin secreto, 200 con el servicio disponible y 503 con él detenido. Las páginas ya generadas siguieron en línea. El cron y el flujo de GitHub no se han ejecutado, porque aún no hay aplicación desplegada.

## Plan de contingencia

### Qué sigue funcionando si Supabase se pausa

| Parte | Comportamiento |
| --- | --- |
| Páginas públicas ya generadas | Siguen en línea. Next.js conserva la última versión correcta si falla una renovación |
| Imágenes | Pueden fallar: solo quedan las que Vercel tenga en caché |
| Panel y login | No funcionan hasta reanudar el proyecto |
| Una publicación nueva del sitio | Usa la copia de contingencia si la base de datos no responde |

### Copias

| Copia | Contiene | Cuándo | Dónde |
| --- | --- | --- | --- |
| **Contingencia** (`npm run snapshot`) | Solo lo publicado: `fallback/content.json` e imágenes en `public/fallback/` | Después de publicar cambios importantes | En el repositorio |
| **Respaldo** (`supabase db dump`) | Toda la base de datos, incluidos borradores | Una vez al mes y antes de cada migración | En `backups/`, en el equipo de Devius. Git lo ignora |

El respaldo de la base de datos no incluye los archivos de Storage. Conserva los originales de las imágenes. No subas respaldos a GitHub: el repositorio es público y contienen borradores y notas internas.

```bash
supabase db dump --db-url "$SUPABASE_DB_URL" -f backups/esquema.sql
supabase db dump --db-url "$SUPABASE_DB_URL" --data-only -f backups/datos.sql
```

### Qué hacer en cada caso

| Situación | Acción |
| --- | --- |
| Llega el aviso de pausa | Entrar al panel de Supabase o usar el sitio, y revisar por qué no corrió el cron |
| El proyecto está pausado | Pulsar **Resume project** en Supabase. El plazo actual es de un año y, en el plan gratuito, la base de datos no puede superar 1 GB |
| Las imágenes fallan mientras tanto | Cambiar `CONTENT_SOURCE` a `snapshot` en Vercel y volver a desplegar. El sitio usa solo la copia del repositorio |
| Se supera una cuota de Supabase | Las peticiones pueden devolver 402. Activar `snapshot`, borrar imágenes sobrantes y esperar al siguiente ciclo. El tamaño se mide como promedio, así que borrar no lo arregla al instante |
| Se supera una cuota de Vercel | Vercel puede pausar el sitio y hay que reactivarlo a mano. La copia del repositorio permite publicarlo en otro servicio |
| Las pausas se repiten | Migrar a Neon con un ADR nuevo |

## Riesgos abiertos

1. **Uso comercial.** Vercel Hobby solo admite uso personal o no comercial. Devius confirmó que el portafolio es personal, para presentar sus habilidades y proyectos. Si más adelante ofrece o cobra servicios en el sitio, hay que revisar esta decisión.
2. **Dos cuentas de GitHub.** El repositorio es de `david-arias` y hoy es público. La cuenta conectada a Claude es `david-arias-lentesplus`. Si el repositorio pasa a privado, Vercel Hobby solo desplegará los commits de quien posee la cuenta de Vercel. Conviene crear esa cuenta con `david-arias` y comprobar el primer despliegue.
3. **Copia de contingencia manual.** Si no se actualiza, mostrará contenido antiguo.
4. **Diseño no desplegado.** No existe todavía el proyecto de Supabase ni el de Vercel.

## Consecuencias

- **A favor:** Devius publica sin tocar código, el visitante no depende de que la base de datos responda y ninguna clave con privilegios vive en Vercel.
- **En contra:** hay más piezas que mantener que en un sitio estático, y dos copias que Devius debe recordar.
- **Se revisa si:** cambian los planes gratuitos, el portafolio pasa a uso comercial o las pausas se repiten.

## Fuentes

Supabase: [precios](https://supabase.com/pricing), [pausas](https://supabase.com/docs/guides/platform/free-project-pausing), [claves de API](https://supabase.com/docs/guides/getting-started/api-keys), [seguridad de la API](https://supabase.com/docs/guides/api/securing-your-api), [acceso a Storage](https://supabase.com/docs/guides/storage/security/access-control), [TOTP](https://supabase.com/docs/guides/auth/auth-mfa/totp), [copias](https://supabase.com/docs/guides/platform/backups) y [uso justo](https://supabase.com/docs/guides/platform/billing-faq).

Vercel: [plan Hobby](https://vercel.com/docs/plans/hobby), [términos](https://vercel.com/legal/terms), [Cron Jobs](https://vercel.com/docs/cron-jobs/usage-and-pricing), [Schedules](https://vercel.com/docs/schedules/limits) y [autoría de commits](https://vercel.com/docs/deployments/troubleshoot-project-collaboration).

Otras: [Next.js ISR](https://nextjs.org/docs/app/guides/incremental-static-regeneration), [eventos de GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), [Cloudflare Workers](https://developers.cloudflare.com/workers/platform/pricing/), [Neon y D1](https://neon.com/guides/neon-free-plan-vs-cloudflare-d1-workers-free) (comparativa escrita por Neon) y [Firebase Storage](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024).
