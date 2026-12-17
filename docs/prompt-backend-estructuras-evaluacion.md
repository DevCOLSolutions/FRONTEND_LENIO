# Prompt para la IA del backend: estructuras de evaluación como plantilla (coherencia de escala, origen y uso)

Copia todo lo que está debajo de la línea y pégalo en la otra IA. Se apoya en lo que ya dejaste en el prompt de Preferencias académicas (Bloque 4: `PUT` y `DELETE` de plantillas, `nodeCount`, `activityCount`, `rootNodes`, permisos y nombre único). Esto **completa** ese bloque con lo que encontró el frontend al construir la tarjeta.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. No toques el frontend. Nunca leas ni pegues el `appsettings.json` real ni secretos. Los textos que vea la persona van en **primera persona del plural y voz activa**. Haz **tres bloques, un commit por bloque**, mensajes en español, sin push.

## Cómo lo usa el frontend hoy

La pantalla Configuración → Espacio → Preferencias académicas tiene la tarjeta **Estructuras de evaluación**:

- Lista `GET evaluation-schemes?isTemplate=true` (sin `classId`) y muestra nombre, `rootNodes` (nombre y peso), `activityCount`.
- **Ver estructura:** `GET evaluation-schemes/{id}` y dibuja el árbol (`rootNodes` con `children`, `weightPercentage`, `nodeType`, `orderIndex`).
- **Editar nombre:** `PUT evaluation-schemes/{id}` con `{ name, description }`.
- **Duplicar** y **Guardar la estructura de una clase como plantilla:** `POST evaluation-schemes/{id}/clone` con `{ newName, asTemplate: true, targetClassId: null, targetPeriodId: null }`.
- **Eliminar:** `DELETE evaluation-schemes/{id}`.
- Errores que ya traduce: `EvaluationScheme.DuplicateName`, `NotATemplate`, `HasGrades`, `Forbidden`, `NotFound`.

Y falta (lo hará el frontend después): en la planilla de una clase, **"Usar una estructura guardada"**, que clona la plantilla a la clase y al periodo (`asTemplate: false`, `targetClassId`, `targetPeriodId`).

## Bloque 1. La escala de la clase manda al usar una plantilla

Hoy `EvaluationScheme.Clone` copia `ScaleMin`, `ScaleMax`, `PassingScore` y `DecimalPlaces` **de la plantilla de origen**. Si una plantilla se guardó desde una clase de 1,0 a 5,0 y se usa en una clase de 0 a 100, el esquema queda con una escala distinta a la de la clase y las notas se validan contra la escala equivocada.

- Al clonar **hacia una clase** (`AsTemplate = false` con `TargetClassId`), el esquema nuevo debe tomar la **escala vigente de la clase** (mínimo, máximo, nota para aprobar y decimales de su configuración de valoración). Los **pesos y la estructura de nodos no dependen de la escala**, así que se copian tal cual.
- Al clonar **hacia una plantilla** (`AsTemplate = true`), se conserva la escala del origen solo como dato informativo; la plantilla no impone su escala a nadie. Documéntalo en el comentario XML del endpoint.
- Al crear un esquema nuevo en una clase (`POST evaluation-schemes` con `ClassId`), verifica que la escala por defecto salga de la clase cuando el cliente no la envía; si hoy usa valores fijos (1,0 a 5,0, etc.), cámbialo para leerlos de la clase y repórtalo.
- Pruebas: plantilla de 1 a 5 usada en clase de 0 a 100 → el esquema queda de 0 a 100 con los mismos pesos y nodos; plantilla a plantilla conserva la escala del origen; esquema nuevo sin escala toma la de la clase.

## Bloque 2. Origen y uso de las plantillas de estructura

Igual que lo hicimos con las clases y su plantilla de valoración, la planilla debe poder decir "Creada desde: X", y la tarjeta debe poder decir cuántas clases la usan.

- Agrega a `EvaluationScheme` el campo opcional `SourceTemplateId` (clave foránea al propio `EvaluationScheme`, **`ON DELETE SET NULL`**) con migración. Se llena cuando se **clona una plantilla hacia una clase** (el origen es esa plantilla). No se llena al clonar entre periodos de una clase ni al guardar una estructura de clase como plantilla (el origen sería otro esquema de clase, que no es una plantilla). Si el origen es una plantilla, queda; si no, `null`.
- `EvaluationSchemeDetailResponse` y `EvaluationSchemeSummaryResponse` devuelven `sourceTemplate: { id, name } | null` (nombre leído al momento; si la plantilla se borró, `null`).
- La lista de plantillas (`GET evaluation-schemes?isTemplate=true`) incluye `usedByCount`: cuántos esquemas de clase tienen esa plantilla como `SourceTemplateId`.
- `DELETE` de una plantilla sigue siendo seguro: los esquemas de clase ya tienen su copia y solo pierden el origen (`null`). Verifica con prueba que no se borra nada de las clases.
- Migración de datos: los esquemas existentes quedan con `null`; no inventes el origen.
- Pruebas: clonar plantilla a clase (origen lleno), clonar entre periodos (origen `null`), guardar como plantilla (origen `null`), borrar la plantilla (clases intactas, origen `null`), `usedByCount` correcto, y esquemas antiguos con `null`.

## Bloque 3. Contratos, permisos y lectura de plantillas

- **Lectura:** `GET evaluation-schemes/{id}` de una plantilla debe poder leerla cualquier miembro del espacio (no solo quien la gestiona) y no debe requerir `classId`. Confirma con prueba.
- **Permisos al usar una plantilla en una clase** (`AsTemplate = false`): siguen las reglas de esa clase (quien puede editar la planilla de la clase), no las de gestionar plantillas. Confirma con prueba que un miembro que puede editar su clase puede aplicar una plantilla sin ser administrador.
- **`HasGrades`:** una plantilla no debería tener calificaciones nunca. Confirma que el clon a plantilla **no copia** calificaciones ni fechas de entrega (hoy `Clone` no copia `DueDate`; deja una prueba que lo asegure) y que por tanto `HasGrades` solo se dispara por datos antiguos; si no tiene sentido mantenerlo, repórtalo en lugar de borrarlo.
- Documentación de la API (comentarios XML y `ProducesResponseType`) al día para todos los cambios.
- Actualiza `lenio-producto.md` y las capas de habilidades de la IA donde se hable de estructuras de evaluación (dónde se guardan y que se reutilizan desde la planilla). Sube `KnowledgeVersion` y avísame para actualizar mi `appsettings.json`.
- Todas las suites pasan (`Lenio.Domain.Tests`, `Lenio.Application.Tests`, `Lenio.Infrastructure.Tests`, `Lenio.Api.Tests`; si las de integración fallan por el entorno compartido, separa las preexistentes) y `Lenio.Api` compila en Release.

## Fuera de alcance (no lo hagas ahora)

- Herramientas de IA para estructuras de evaluación (crear, editar, aplicar). Se retoman cuando volvamos a la IA, al final.
- Crear una plantilla de estructura desde cero sin clase: ya existe `POST evaluation-schemes` con `isTemplate = true` y `initialNodes`; el frontend no lo usa todavía.

## Entrega

Reporte breve con: los tres commits, las migraciones y su efecto en datos existentes, cómo quedó la escala al usar una plantilla en una clase (con un ejemplo de JSON antes y después), el contrato final de `sourceTemplate` y `usedByCount` (con ejemplo), qué hace `HasGrades` ahora, las decisiones que tomaste y no estaban en este texto, la nueva `KnowledgeVersion` y las pruebas ejecutadas. Si necesitas una decisión de negocio, pregúntame; no inventes.
