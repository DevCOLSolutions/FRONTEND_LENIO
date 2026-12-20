# Backend: resumen de progreso de configuración de una clase

El tablero de la clase muestra la tarjeta «Configura tu clase» con ocho pasos (periodos, escala, estudiantes, planilla, horario, descriptores, recursos y primera tarea). Hoy el frontend lo calcula juntando **seis o más consultas** (`grading-setup`, estudiantes, tareas, esquemas de evaluación, archivos, y un `periods/{periodId}/usage` por cada periodo). Con varios periodos eso tarda en cargar. Se pide **un solo endpoint** que devuelva los números ya contados. El frontend seguirá decidiendo qué paso está «listo» y qué texto mostrar; el servidor solo cuenta.

Regla de trabajo: solo agregar este endpoint. No modificar los endpoints existentes ni sus respuestas. Código y comentarios como el resto del proyecto; textos de error en español.

## Endpoint

`GET /api/v1/classes/{classId}/setup-progress`

- `classId` es el `PublicId` de la clase.
- Encabezado `X-Workspace-Id` obligatorio (igual que `GET /classes/{classId}/periods/{periodId}/usage`).
- Permisos: solo el docente titular o Owner/Admin del espacio. Si no, `403 Class.Forbidden`. Clase inexistente: `404 Class.NotFound`. Sin sesión: `401`.
- Funciona también con la clase archivada (solo lectura).
- Seguir el patrón de `GetClassPeriodUsageQuery` (query + handler en `Features/Classes/Queries/GetClassSetupProgress/`, `IQuery<...>`, `AsNoTracking`, sin cargar entidades completas: solo conteos).

## Respuesta `200`

```json
{
  "classId": "abc123",
  "periodsCount": 4,
  "periodsWithDatesCount": 4,
  "performanceLevelsCount": 4,
  "minGrade": 1.0,
  "maxGrade": 5.0,
  "passingGrade": 3.0,
  "decimalPlaces": 1,
  "studentsCount": 28,
  "periodsWithEvaluationStructureCount": 1,
  "periodsWithScheduleCount": 1,
  "periodsWithDescriptorsCount": 2,
  "resourcesCount": 12,
  "assignmentsCount": 3
}
```

## Cómo se cuenta cada campo

| Campo | Definición |
| --- | --- |
| `periodsCount` | Periodos académicos de la clase (`ClassAcademicPeriod`). |
| `periodsWithDatesCount` | De esos, los que tienen fecha de inicio y de fin. |
| `performanceLevelsCount`, `minGrade`, `maxGrade`, `passingGrade`, `decimalPlaces` | Lo mismo que hoy devuelve `GET /classes/{classId}/grading-setup`. |
| `studentsCount` | Estudiantes matriculados y activos en la clase (los que hoy lista `GET /classes/{classId}/students`; no contar retirados ni eliminados). |
| `periodsWithEvaluationStructureCount` | Periodos que tienen un esquema de evaluación **de la clase** (no plantilla) con `NodesCount > 0`. Un esquema vacío no cuenta. Misma regla que `EvaluationSchemeResponses.NodesCount`. |
| `periodsWithScheduleCount` | Periodos con al menos una franja (`ScheduleSlotsCount > 0` en `ClassPeriodUsageCalculator`). |
| `periodsWithDescriptorsCount` | Periodos con descriptores de desempeño (`HasDescriptors` en `ClassPeriodUsageCalculator`). |
| `resourcesCount` | Archivos y documentos (nodos que **no** son carpetas, no eliminados) dentro de la carpeta de la clase y sus subcarpetas. |
| `assignmentsCount` | Tareas de la clase, sin las eliminadas (papelera) ni archivadas. Cualquier estado cuenta: borrador, programada, publicada o cerrada. |

Para no repetir lógica, reutilizar `ClassPeriodUsageCalculator` (o extraer de él lo mínimo) en vez de duplicar las reglas de horario y descriptores; pero **sin** calcular notas, asistencia ni planes, que aquí no se usan. Lo importante es que sea pocas consultas agrupadas por periodo, no una por periodo.

## Pruebas

1. Clase recién creada con periodos y escala: devuelve los conteos de periodos y niveles, el resto en cero.
2. Un esquema con nodos en un solo periodo: `periodsWithEvaluationStructureCount = 1`; un esquema sin nodos no suma.
3. Franjas en un periodo y descriptores en dos: `periodsWithScheduleCount = 1`, `periodsWithDescriptorsCount = 2`.
4. Estudiante retirado no suma; tarea en papelera no suma; carpeta vacía no suma como recurso.
5. Otro usuario sin ser Owner/Admin: `403`. Clase de otro espacio: `404`.
6. Clase archivada: responde normalmente.

## Después (lo hace el frontend, no el backend)

Cuando este endpoint esté desplegado, el frontend reemplaza las consultas sueltas de `useClassSetupProgress` por esta sola llamada y mantiene la regla de que planilla, horario y descriptores basta con que **un** periodo los tenga.
