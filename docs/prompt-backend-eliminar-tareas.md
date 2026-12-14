# Prompt backend: eliminar tareas (soft delete + papelera + hard delete)

Hoy `DELETE /api/v1/classes/{classId}/assignments/{assignmentId}` solo permite borrar borradores
(`ClassAssignment.CannotDeleteNonDraft`) y los elimina de forma definitiva. Necesitamos poder eliminar
una tarea en **cualquier estado**, con dos niveles: **papelera (soft delete, recuperable)** y
**eliminación definitiva (hard delete)**. Sigue el mismo patrón que ya usa el repositorio de archivos
(`RepositoryNode.DeletedAtUtc`, papelera y `RepositoryTrashPurgeBackgroundWorker` con retención).

## Reglas de negocio

1. **Soft delete (papelera)**: aplica a tareas en cualquier estado (borrador, programada, publicada,
   cerrada, archivada).
   - La tarea deja de aparecer en el listado normal y en cualquier otro lugar (agenda, tablero, métricas).
   - Se conservan entregas, adjuntos, ampliaciones, destinatarios y calificaciones.
   - Se guarda `DeletedAtUtc` (y quién la eliminó si ya hay un campo estándar para eso) y el estado
     con el que estaba (`StatusBeforeDeletion`) para poder restaurarla igual.
   - Si estaba **programada**, deja de publicarse: el worker `ScheduledAssignmentPublishWorker` debe
     ignorar las tareas en papelera.
   - Si tiene evento de agenda (`CalendarEvent`), se oculta o elimina mientras esté en papelera y se
     recrea al restaurar.
   - Si está ligada a la planilla (`EvaluationNodeId`): la actividad **desaparece de la planilla pero
     conserva sus calificaciones** (ocúltala con una marca en el nodo, o la solución más limpia que
     encuentres revisando el modelo de `EvaluationNode`). Al restaurar, reaparece con sus notas.
     Los pesos de los hermanos deben seguir sumando 100 % mientras esté oculta.
   - Periodo cerrado: si la actividad ligada está en un periodo cerrado, responde 409
     `ClassAssignment.GradebookPeriodClosed` (misma regla que ya aplicas en el resto).

2. **Restaurar**: devuelve la tarea al estado que tenía. Si estaba programada y su fecha ya pasó,
   queda publicada. Reaparece en la planilla y en la agenda.

3. **Hard delete (definitivo)**: solo si la tarea **ya está en la papelera**, o si es un **borrador sin
   entregas** (en ese caso se permite directo, como hoy). Elimina la tarea, entregas, adjuntos
   (storage incluido), ampliaciones, evento de agenda y **el nodo de la planilla con sus
   calificaciones** (reequilibrando hermanos como ya haces). Es irreversible.

4. **Purga automática**: un worker elimina definitivamente las tareas que lleven más de N días en la
   papelera (reutiliza la configuración de retención del repositorio si existe; si no, 30 días).
   Cada tarea en papelera debe exponer cuándo se purgará (`purgeAtUtc`).

## Contrato HTTP

Todos con los mismos permisos, `X-Workspace-Id` y validaciones de clase/tarea que el resto.

| Método y ruta | Qué hace |
|---|---|
| `DELETE /classes/{classId}/assignments/{id}` | **Soft delete** (a la papelera). 204. Reemplaza el comportamiento actual. |
| `POST /classes/{classId}/assignments/{id}/restore` | Restaura. Devuelve `ClassAssignmentResponse`. 409 `ClassAssignment.NotDeleted` si no está en la papelera. |
| `DELETE /classes/{classId}/assignments/{id}/permanent` | **Hard delete**. 204. 409 `ClassAssignment.MustBeInTrash` si no está en la papelera y no es un borrador sin entregas. |
| `GET /classes/{classId}/assignments?deleted=true` | Lista **solo** las de la papelera. Sin el parámetro (o `false`) nunca incluye eliminadas. |

- `GET /assignments/{id}` de una tarea en papelera debe seguir funcionando (para poder mostrarla
  en la papelera); el resto de acciones sobre ella (publicar, cerrar, programar, editar, calificar…)
  responden 409 `ClassAssignment.InTrash`.
- Agrega a `ClassAssignmentResponse`: `deletedAtUtc` (null si no está eliminada) y `purgeAtUtc`
  (cuándo se borrará definitivamente; null si no está eliminada). Las respuestas siguen en camelCase.
- El estado (`status`) de una tarea en papelera sigue siendo el que tenía antes de eliminarla.
- En el listado de la papelera incluye también el número de entregas y de calificaciones que
  tiene la tarea (`submissionsCount` / `gradedCount` si ya existen, o el equivalente), para que el
  frontend pueda advertir antes de borrarla definitivamente.

## Verificación esperada

- Migración (columnas nuevas, índices para filtrar por `DeletedAtUtc`) y aplicarla.
- Pruebas de dominio y de aplicación: soft delete en cada estado; restaurar (incluida una programada
  vencida); hard delete permitido desde papelera y para borrador sin entregas; hard delete rechazado
  para una publicada fuera de la papelera; la planilla oculta/recupera la actividad con sus notas;
  el worker de publicación ignora las tareas en papelera; el worker de purga.
- Recuérdame reiniciar `Lenio.Api` al terminar.
