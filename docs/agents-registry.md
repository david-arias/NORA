# Registro de agentes de NORA

**Actualizado:** 2026-12-27
**Estado de validación:** ningún prompt se ha probado con tareas reales.

Este registro resume el [catálogo completo](https://claude.ai/artifact/EGSEFrLpqyd5imH4eBJ5E8), un documento externo y privado.

## Estados

- **Activo:** participa de forma habitual en el MVP.
- **Puntual:** entra en momentos concretos, indicados en la tabla.
- **Reserva:** no se activa salvo que cambien las necesidades. Ahora no hay ninguno.

MINERVA y POSEIDÓN pasaron a Activo el 2026-12-27 por decisión de Devius, al incorporar login, base de datos y subida de imágenes ([ADR-002](ADR-002-stack.md)).

El estado indica cuándo se usa cada rol. No significa que el agente esté en ejecución.

## Registro

| Nombre | Rol | Estado MVP | Entradas/Salidas | Notas de solapamiento |
| --- | --- | --- | --- | --- |
| GAIA | Orquestación: plan, asignación y cierre | Activo | **Entra:** petición, estado global y salidas de los agentes. **Sale:** JSON con plan y estado | No produce código, textos ni pruebas. No anula el veredicto de HADES ni sustituye la aprobación de Devius |
| MINERVA | Políticas de seguridad, secretos y autenticación | Activo | **Entra:** arquitectura o diff, dependencias y nombres de variables. **Sale:** Markdown con hallazgos | Decide CSP, acceso al panel y validación de subidas; ÉTER y HEFESTO los aplican. Define la autenticación; ELEUTIA, el flujo de entrada |
| HEFESTO | Estructura del código, lógica, build y CI/CD | Activo | **Entra:** tarea, requisitos, componentes y contratos. **Sale:** Markdown con código por archivo | Integra los componentes de DEMÉTER. Gestiona el pipeline; ÉTER, el destino. No aprueba su propio trabajo |
| ÉTER | Hosting, dominio, caché HTTP y contratos de API | Puntual: arquitectura y publicación | **Entra:** salida del build, rutas, políticas y entornos. **Sale:** Markdown con configuración | Define el contrato de API; HEFESTO lo implementa. Lleva la caché HTTP; POSEIDÓN, la de datos |
| POSEIDÓN | Modelo, permisos de datos, validación e integridad | Activo | **Entra:** entidades, quién lee y escribe, y frecuencia de cambio. **Sale:** Markdown con esquema y reglas | Escribe las políticas RLS según el criterio de MINERVA. Define la estructura; APOLO escribe el contenido y ELEUTIA los datos ficticios |
| DEMÉTER | Componentes visuales, tokens y estilos | Activo | **Entra:** recorridos, textos, stack y referencias visuales. **Sale:** Markdown con código de componentes | Decide el aspecto; HEFESTO se ocupa de rutas y datos. Cumple los criterios de ARTEMISA |
| ARTEMISA | Recorridos, navegación y accesibilidad | Activo | **Entra:** objetivo, público y páginas por revisar. **Sale:** Markdown con recorridos y hallazgos | Fija los criterios; DEMÉTER los implementa y HADES automatiza las comprobaciones |
| ELEUTIA | Entornos, plantillas, datos ficticios y onboarding | Puntual: arranque del repositorio | **Entra:** stack, nombres de variables y tipos de contenido. **Sale:** Markdown con entornos y plantillas | Define qué entornos existen; ÉTER los configura. Escribe los pasos de arranque; APOLO los lleva al README |
| APOLO | Documentación, textos y propuesta de curaduría | Activo | **Entra:** decisiones, cambios y datos confirmados. **Sale:** Markdown listo para guardar | Documenta decisiones ajenas, no las toma. Propone proyectos; Devius aprueba ([ADR-001](ADR-001-curadoria.md)) |
| HADES | Pruebas, veredicto técnico y plan de reversión | Activo | **Entra:** cambio, criterios, entorno y última versión estable. **Sale:** JSON con pruebas y veredicto | No corrige fallos: los asigna. HEFESTO revierte el código y ÉTER la plataforma |

## System Prompts

Cada archivo contiene solo el prompt, listo para copiar entero.

- [GAIA](prompts/01-gaia.md)
- [MINERVA](prompts/02-minerva.md)
- [HEFESTO](prompts/03-hefesto.md)
- [ÉTER](prompts/04-eter.md)
- [POSEIDÓN](prompts/05-poseidon.md)
- [DEMÉTER](prompts/06-demeter.md)
- [ARTEMISA](prompts/07-artemisa.md)
- [ELEUTIA](prompts/08-eleutia.md)
- [APOLO](prompts/09-apolo.md)
- [HADES](prompts/10-hades.md)

## Contrato de salida

Todos devuelven estos cuatro campos, en este orden:

1. Resumen
2. Entregables/Artefactos
3. Riesgos o bloqueos
4. Siguiente agente sugerido: un nombre del registro, `HUMANO` o `NINGUNO`

En JSON, las claves son `resumen`, `entregables_artefactos`, `riesgos_o_bloqueos` y `siguiente_agente_sugerido`.

## Cambios en el registro

Devius aprueba cualquier alta, baja o cambio de estado. Si cambia el límite de un agente, hay que revisar también la fila del otro agente implicado y los dos prompts.
