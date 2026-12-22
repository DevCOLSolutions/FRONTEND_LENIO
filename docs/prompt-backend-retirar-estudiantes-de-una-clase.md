# Backend: retirar estudiantes de una clase

## Dónde trabajar
Sobre la rama `feat/trasladar-estudiantes-entre-clases`, para subir todo junto.
No hay usuarios ni datos reales: no hace falta compatibilidad hacia atrás.

## Problema
Hoy, para sacar a alguien de una clase solo se puede borrar su matrícula (`RemoveStudentFromClass` y
`BulkRemoveStudentsFromClass`). Las notas quedan sueltas y no hay rastro de que estuvo ni de cuándo se fue.
El enum `StudentEnrollmentStatus` ya tiene `Withdrawn`, pero nada lo asigna.

En cada clase un estudiante queda en uno de tres estados: **Activo, Retirado o Trasladado**.
(`Graduated` no se usa en esta pantalla. `Student.IsActive` no se toca ni se usa aquí.)

## Reglas
**Retirar** (estuvo y se fue)
- `POST /classes/{classId}/students/withdraw` con `{ studentIds: [], reason?: string }` (máximo 500).
- Uno o varios, todo o nada. Solo quienes estén `Active` en esa clase.
- La matrícula queda `Withdrawn`, con fecha, quién lo hizo y motivo.
- Conserva notas, consolidados y asistencia, solo para consulta.
- Un retirado no entra en nada de ahí en adelante, igual que un trasladado: asistencia nueva, planilla,
  grupos aleatorios, ruleta, tareas, conteos y límites del plan. Revisar todos los sitios donde hoy se
  excluye `Transferred`, incluidos los que filtran por «distinto de Transferred».

**Reincorporar**
- `POST /classes/{classId}/students/reactivate` con `{ studentIds: [] }`.
- Vuelve a `Active` con sus datos anteriores. Las sesiones de mientras estuvo fuera no le cuentan como falta.
- Respeta el límite de estudiantes del plan.
- Agregar de nuevo a la clase (uno a uno o en lote) a un retirado también lo reincorpora, sin duplicar.

**Eliminar** (lo agregaron por error)
- Los endpoints actuales de sacar de la clase solo borran si no tiene **ninguna** nota, consolidado,
  asistencia ni traslado en esa clase. Si tiene, rechazar con `409 ClassStudent.HasHistory` y un mensaje
  en español que sugiera retirarlo. En lote: todo o nada, indicando quiénes tienen historial.
- Una nota en 0 cuenta como nota.

## Lo que debe devolver la lista de la clase
En `ClassEnrollmentResponse` (`GET /classes/{classId}/students`):
- `status`: `Active`, `Withdrawn` o `Transferred`.
- `leftAtUtc`: fecha de retiro o traslado; nulo si está activo.
- `leftReason`: motivo del retiro, si lo hay.
- `hasHistory`: si tiene notas, consolidados, asistencia o traslados en la clase (para saber si se puede
  eliminar).

## Pruebas
- Retirar conserva notas y asistencia, y el retirado no aparece en planilla, asistencia ni dinámicas.
- Reincorporar no duplica la matrícula ni le suma faltas del tiempo fuera.
- No se puede eliminar a quien tiene historial, aunque su única nota sea 0.
- Un periodo cerrado antes del retiro conserva su definitiva.
- Si falla un estudiante de un grupo, no se retira ni se elimina ninguno.
- Las rutas nuevas quedan en `RouteIsolationCatalog`.
