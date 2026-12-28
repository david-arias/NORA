# ADR-001: Curaduría de proyectos

- **Estado:** Aceptado
- **Fecha:** 2026-12-27
- **Decide:** Devius
- **Redacta:** APOLO
- **Fecha de aceptación:** 2026-12-27

## Contexto

La descripción inicial de NORA incluye la curaduría de proyectos, pero ninguno de los diez agentes propuestos la tenía asignada. Hace falta definir quién prepara la selección y quién decide qué se publica.

Un agente no puede confirmar por sí solo la participación de Devius en un proyecto, sus resultados ni si hay permiso para mostrarlo.

## Decisión

APOLO redacta y ordena los candidatos. Devius aprueba qué entra en el portafolio. No se crea un undécimo agente.

| Paso | Responsable | Resultado |
| --- | --- | --- |
| 1. Aportar proyectos y evidencia | Devius | Lista de candidatos |
| 2. Redactar una ficha por candidato | APOLO | Fichas con huecos marcados `[PENDIENTE]` |
| 3. Ordenar y justificar | APOLO | Propuesta ordenada |
| 4. Aprobar, descartar o aplazar | Devius | Selección final |
| 5. Preparar la publicación de lo aprobado | GAIA | Tareas asignadas |

Si un candidato contiene información sensible, MINERVA lo revisa antes del paso 4.

### Criterios para ordenar

1. **Relevancia** para el objetivo y el público, ambos `[PENDIENTE]`.
2. **Evidencia disponible:** código, demo, capturas o documentos que se puedan mostrar.
3. **Aportación de Devius:** su papel está claro y confirmado.
4. **Variedad:** el proyecto muestra algo que los demás no muestran.

APOLO explica el orden con palabras. No usa puntuaciones numéricas, porque darían una precisión que no existe.

### Condiciones para publicar

- Devius aprobó el proyecto de forma explícita. El silencio no cuenta como aprobación.
- El papel de Devius y los resultados citados están confirmados.
- Hay permiso para mostrar nombres, imágenes o datos de terceros.
- La ficha no contiene ningún `[PENDIENTE]`.

### Plantilla de candidato

```markdown
## [Nombre del proyecto]

- Problema: [PENDIENTE]
- Papel de Devius: [PENDIENTE]
- Solución: [PENDIENTE]
- Tecnologías: [PENDIENTE]
- Resultado confirmado: [PENDIENTE]
- Evidencia y enlaces: [PENDIENTE]
- Permiso para publicar: [PENDIENTE]
- Motivo de su posición: [PENDIENTE]
- Decisión de Devius: [PENDIENTE] (aprobado, descartado o aplazado)
```

## Alternativas consideradas

| Alternativa | Motivo para no elegirla |
| --- | --- |
| Crear un undécimo agente de curaduría | Se solaparía con APOLO, que ya redacta las fichas, y añadiría otro prompt que mantener |
| Asignarla a GAIA | GAIA coordina y valida; no produce contenido |
| Que la haga solo Devius | Es viable, pero pierde una propuesta comparable y justificada |

## Consecuencias

- **A favor:** hay un solo responsable del contenido y Devius conserva el control de lo que se publica.
- **En contra:** la publicación depende de que Devius responda, y APOLO acumula documentación y curaduría.
- **Se revisa si:** el volumen de candidatos impide a APOLO mantener la documentación al día.
