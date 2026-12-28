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

Esto es lo que existe hoy. La estructura prevista para el código está en [arquitectura](docs/architecture.md).

```text
NORA/
├── .gitignore
├── README.md
├── HANDOFF.md
├── docs/
│   ├── agents-registry.md
│   ├── ADR-001-curadoria.md
│   ├── ADR-002-stack.md
│   ├── architecture.md
│   ├── data-model.md
│   └── prompts/                  # 01-gaia.md a 10-hades.md
└── supabase/
    ├── migrations/               # esquema inicial con RLS
    ├── rollback/                 # reversión del esquema
    └── tests/database/           # pruebas de permisos
```

| Ubicación | Contenido | Estado |
| --- | --- | --- |
| `docs/` | Registro de agentes, decisiones (ADR), arquitectura, modelo de datos y System Prompts | Vigente |
| `supabase/` | Esquema, reversión y pruebas | Escrito y probado con un entorno simulado; sin aplicar a un proyecto real |
| Código de la aplicación | Diseñado en [arquitectura](docs/architecture.md) | Por construir |
| Contenido de proyectos | Se cargará desde el panel | `[PENDIENTE]` |

## Instalación y uso

`[PENDIENTE]`: todavía no hay aplicación que ejecutar. Los nombres de las variables de entorno están en [ADR-002](docs/ADR-002-stack.md#claves).
