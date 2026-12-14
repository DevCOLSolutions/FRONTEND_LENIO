# Backend: ligar las tareas a la planilla de valoraciones

## Qué se quiere

Al crear una tarea, el profesor puede elegir **"Calificarla en la planilla"**. Si lo elige, la tarea debe aparecer **de inmediato** como una **actividad (nodo Leaf)** en la planilla de valoraciones de la clase, dentro del periodo y del eje o instrumento que escogió. Calificar la tarea y calificar la actividad son lo mismo: una sola nota.

Esto reemplaza lo que hoy se dijo de "score y feedback se guardan solo en `ClassAssignmentSubmission` sin acoplar `GradeEntry`": cuando la tarea está ligada a la planilla, la nota **sí** debe vivir en `GradeEntry`.

## Contrato nuevo (lo que el frontend ya envía y espera)

### `POST /classes/{classId}/assignments` y `PUT .../assignments/{id}`

Campos nuevos, ambos opcionales y siempre juntos:

| Campo | Tipo | Significado |
|---|---|---|
| `academicPeriodPublicId` | string | Periodo de la clase donde se crea la actividad (ya existía en el request; ahora el frontend lo envía). |
| `gradebookParentNodeId` | string | `id` del nodo **Group** de la planilla que será el padre de la actividad: un **instrumento**, o un **eje** que no tenga instrumentos. Es el mismo `id` que devuelve el gradebook en `columns`. |

Si no vienen, la tarea no se califica en la planilla (comportamiento actual).

### `ClassAssignmentResponse`

Agregar:

| Campo | Tipo | Significado |
|---|---|---|
| `gradebookNodeId` | string \| null | `id` del nodo Leaf creado para esta tarea; `null` si no está ligada. |

(`academicPeriodPublicId` ya está en la respuesta; debe llenarse con el periodo elegido.)

## Reglas

1. **Crear.** Si vienen los dos campos, en la misma transacción que crea la tarea:
   - Validar que el periodo pertenece a la clase y **no está cerrado**.
   - Validar que el nodo padre existe, es `Group`, pertenece al esquema de esa clase y a ese periodo.
   - Crear un nodo `Leaf` hijo de ese padre: `name` = título de la tarea, `dueDate` = `dueAtUtc`, `description` = instrucciones si el nodo la admite, mismo color/palette que el padre.
   - **Peso:** el hijo entra con el peso que corresponda al reparto equitativo entre hermanos (bps locales), igual que hace hoy el alta de actividades desde la planilla, y los hermanos se reequilibran como en ese flujo. No inventar otra regla: reutilizar el comando que ya crea actividades (`CreateEvaluationNode`/equivalente).
   - Guardar el vínculo `ClassAssignment.EvaluationNodeId` (nullable, FK al nodo) y devolver `gradebookNodeId`.
2. **Visibilidad.** El nodo Leaf se crea **en el momento de crear la tarea**, sin importar el estado (borrador, programada, publicada). El profesor la ve en la planilla desde el primer minuto.
3. **Sincronía título y fecha.** Al editar la tarea (`PUT`), actualizar `name` y `dueDate` del nodo. Al revés: si el profesor renombra o cambia la fecha de la actividad desde la planilla, reflejarlo en la tarea (o bloquear ese cambio en el nodo ligado y devolver un error claro; decidir una de las dos y avisar al frontend).
4. **Notas.** `PUT .../submissions/{studentId}/grade` con `score` debe escribir/actualizar el `GradeEntry` del estudiante en ese nodo (y viceversa: una nota puesta desde la planilla debe verse como `score` de la entrega, con `status = graded`). `feedback` sigue en la entrega; si `GradeEntry` ya tiene campo de comentario, usar el mismo.
5. **Estudiantes destinatarios.** Si la tarea es para `specificStudents`, los demás estudiantes de la clase no deben poder recibir nota en esa actividad: marcarla como no aplicable (`isExcused`/equivalente) o excluirla del promedio de ellos, según lo que ya soporte la planilla. Pedir al frontend el comportamiento visual si hace falta un estado nuevo.
6. **Ampliar/cambiar destinatarios** (`PUT .../targets`) aplica la misma regla del punto 5.
7. **Eliminar.** `DELETE` solo existe para borradores y ahí **debe borrar también el nodo Leaf** (y rebalancear a los hermanos). Para tareas no borrador, `409` como hoy.
8. **Archivar/cerrar.** No borran el nodo. `close` no cierra el periodo; solo cierra las entregas.
9. **Desligar.** Permitirlo con `PUT` enviando `gradebookParentNodeId = null` solo si el nodo no tiene notas registradas; si las tiene, `409` con un código de error propio (`ClassAssignment.GradebookNodeHasGrades`).
10. **Periodo cerrado.** Si el periodo se cierra, las notas de la tarea quedan de solo lectura igual que cualquier otra actividad.

## Códigos de error sugeridos

- `ClassAssignment.GradebookPeriodRequired` — viene el nodo padre sin periodo, o al revés.
- `ClassAssignment.GradebookPeriodClosed`
- `ClassAssignment.GradebookNodeInvalid` — el nodo no es Group, o no es de esa clase/periodo.
- `ClassAssignment.GradebookNodeHasGrades`

## Cambios de base de datos

- `ClassAssignments.EvaluationNodeId` (nullable, FK a `EvaluationNodes`, índice único filtrado por no nulo: un nodo no puede estar ligado a dos tareas). Una migración.
- Sin datos que migrar: las tareas existentes quedan con `null`.

## Pruebas esperadas

- Crear con vínculo crea el nodo Leaf con nombre, fecha y peso correctos, y la respuesta trae `gradebookNodeId`.
- Crear sin vínculo no toca la planilla.
- Padre de otro periodo o de otra clase: `400`.
- Periodo cerrado: `409`.
- Calificar desde la tarea aparece en `GradeEntry`; calificar desde la planilla aparece en la entrega.
- Borrar un borrador ligado elimina el nodo y reequilibra pesos.
- Editar título/fecha sincroniza el nodo.

## Lo que el frontend NO necesita que cambie

Las demás rutas, enums y formatos de respuesta quedan como están.
