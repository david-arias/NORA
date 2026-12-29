# NORA

NORA es un portafolio personal construido desde cero con presupuesto $0, con el apoyo de un catálogo de diez agentes de IA. Cada agente tiene un rol y unos límites definidos. Devius toma las decisiones finales.

- **Autor:** Devius
- **Público objetivo:** `[PENDIENTE]`
- **Objetivo del portafolio:** uso personal, para presentar las habilidades y los proyectos de Devius como profesional del diseño gráfico, UX/UI y desarrollo frontend
- **Stack:** Next.js en Vercel y Supabase (Postgres, Auth y Storage). Ver [ADR-002](docs/ADR-002-stack.md)
- **Repositorio:** [david-arias/NORA](https://github.com/david-arias/NORA)
- **URL pública:** `[PENDIENTE]`

Para retomar el trabajo, empieza por [HANDOFF.md](HANDOFF.md).

## Agentes

Los agentes son roles definidos mediante prompts, no un sistema en ejecución. Dónde correrán está `[PENDIENTE]`.

| Grupo | Agente | Se ocupa de |
| --- | --- | --- |
| Activo en el MVP | GAIA | Plan, asignación y cierre |
| Activo en el MVP | MINERVA | Seguridad del panel, sesiones, claves y subidas |
| Activo en el MVP | POSEIDÓN | Modelo, permisos de datos e integridad |
| Activo en el MVP | HEFESTO | Estructura del código, lógica, build y CI/CD |
| Activo en el MVP | DEMÉTER | Componentes visuales, tokens y estilos |
| Activo en el MVP | ARTEMISA | Recorridos, navegación y accesibilidad |
| Activo en el MVP | APOLO | Documentación, textos y propuesta de curaduría |
| Activo en el MVP | HADES | Pruebas, veredicto técnico y plan de reversión |
| Puntual | ÉTER | Hosting, dominio, caché HTTP y contratos de API |
| Puntual | ELEUTIA | Entornos, plantillas y datos ficticios |

Las entradas, salidas y límites de cada uno están en el [registro de agentes](docs/agents-registry.md). Sus System Prompts están en [docs/prompts/](docs/prompts/).

## Reglas del proyecto

1. **Presupuesto $0.** No se contrata ningún servicio de pago. Cualquier excepción la aprueba Devius.
2. **Alcance etiquetado.** `[MVP]` es lo que el portafolio usa hoy. `[REFERENCIA]` es diseño documentado que no se construye sin una necesidad concreta y la aprobación de Devius.
3. **Datos confirmados.** Lo que no se sabe se marca `[PENDIENTE]`. No se inventan métricas, credenciales, URLs ni resultados.
4. **Sin secretos en el repositorio.** Solo se documentan nombres de variables, nunca sus valores.
5. **Contrato de salida.** Cada agente devuelve Resumen, Entregables/Artefactos, Riesgos o bloqueos y Siguiente agente sugerido.

## Estructura de carpetas

La estructura completa y sus responsables están en [arquitectura](docs/architecture.md).

```text
NORA/
├── src/app/            # sitio público, /login y /admin
├── src/components/     # galería, sitio y panel
├── src/lib/            # sesión, contenido, imágenes y Supabase
├── supabase/           # esquema con RLS, reversión y pruebas
├── fallback/           # copia de lo publicado, para emergencias
├── scripts/            # generador de esa copia
├── tests/              # pruebas del código
└── docs/               # decisiones, arquitectura, agentes y prompts
```

| Ubicación | Contenido | Estado |
| --- | --- | --- |
| `docs/` | Registro de agentes, decisiones (ADR), arquitectura, modelo de datos y System Prompts | Vigente |
| `supabase/` | Esquema, reversión y pruebas | Probado en un Supabase local completo; sin aplicar a un proyecto real |
| `src/` | Sitio público y panel | Construido y probado en local; sin publicar |
| Contenido de proyectos | Se cargará desde el panel | `[PENDIENTE]` |

## Instalación y uso

Necesitas Node.js 22.18 o posterior y Docker.

```bash
npm ci
npx supabase start            # muestra la URL y la clave pública locales
cp .env.example .env.local    # copia ahí esos dos valores
npm run dev                   # http://localhost:3000
```

Para entrar al panel en local, crea tu cuenta y autorízala. Usa la `SECRET_KEY` que muestra `supabase start`; es solo del entorno local:

```bash
curl -X POST http://127.0.0.1:54321/auth/v1/admin/users \
  -H "apikey: $SECRET_KEY" -H "Content-Type: application/json" \
  -d '{"email":"tu@correo.test","password":"una-clave-larga","email_confirm":true}'

docker exec -it supabase_db_nora psql -U postgres -c \
  "insert into private.admins (user_id) select id from auth.users where email = 'tu@correo.test'"
```

| Comando | Uso |
| --- | --- |
| `npm run lint`, `npm run typecheck`, `npm test` | Comprobaciones del código |
| `npx supabase test db` | Pruebas de permisos y publicación |
| `npm run snapshot` | Actualiza la copia de contingencia con lo publicado |

Los pasos para publicar el sitio están en [puesta en marcha](docs/deployment.md).

## Personalizar

- **Aspecto:** Tailwind CSS 4. La paleta, los papeles de cada color y la tipografía Ubuntu se definen al principio de `src/app/globals.css`. Lo nuevo se escribe con utilidades (`bg-ground`, `text-accent`, `bg-ocean-blue-600`).
- **Textos, imágenes de la portada, foto, bento, contacto, menú y su personaje:** desde `/admin/contenido`. Los textos iniciales están en `src/lib/site.ts`.
- **Proyectos:** desde `/admin`.
