# Prompt para la IA del backend: módulo de Tareas de clase

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, solución `LenioBackend.slnx`, capas `Lenio.Domain`, `Lenio.Application`, `Lenio.Infrastructure`, `Lenio.Api`). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md` y respeta sus reglas.

## Objetivo

El frontend ya tiene la pestaña **Tareas** de una clase (crear, listar, tarjetas con estado). Hoy funciona solo en memoria porque el backend no la soporta completa. Implementa el backend para que el frontend deje de usar datos locales.

## Punto de partida (ya existe, extiéndelo; no crees una entidad paralela)

- Entidad `ClassAssignment` (`Lenio.Domain/Entities/ClassAssignment.cs`) con `PublicId`, `ClassId`, `Title`, `Description`, `DueAtUtc`, `MaxScore`, `Status` (`AssignmentStatus`: Draft=1, Published=2, Closed=3), `CalendarEventId` (sincroniza la fecha límite con la Agenda), `AcademicPeriodId`, `EvaluationCategoryId`, `CreatedAtUtc`, `LastModifiedAtUtc`.
- Endpoints actuales en `ClassesController`: `GET/POST {classId}/assignments`, `PUT/DELETE {classId}/assignments/{assignmentId}`; commands en `Features/Classes/Commands/CreateClassAssignment`, `UpdateClassAssignment`, `DeleteClassAssignment`; respuesta `ClassAssignmentResponse` en `Features/Classes/Common/ClassResponses.cs`.
- Conserva la sincronización con la Agenda y los vínculos con periodo y categoría de evaluación. Mantén compatibles los endpoints existentes (campos nuevos opcionales).

## Reglas obligatorias del proyecto

1. Todo cambio de entidad o mapeo necesita migración EF en `src/Lenio.Infrastructure/Persistence/Migrations/` con `[DbContext(typeof(LenioDbContext))]` y `[Migration("...")]`, y ejecútala de inmediato:
   `dotnet ef database update --project src/Lenio.Infrastructure --startup-project src/Lenio.Infrastructure`
   Verifica que tablas y columnas existen antes de terminar.
2. Los `PublicId` generados son en minúsculas y alfanuméricos Base36 (`0-9a-z`).
3. Las entidades protegen su estado: sin setters públicos, cambios por métodos de dominio. Dominio sin dependencias de EF, ASP.NET ni HTTP.
4. Sigue el patrón existente: command/query + handler + validator (MediatR), `ApiResponse.Create(...)`, `HandleFailure(result)`, `[Authorize]`, versión `api/v{version}`.
5. Todo se filtra por workspace (header `X-Workspace-Id`) y por permisos de la clase, igual que el resto de `ClassesController`. Un usuario no puede ver tareas de clases de otro workspace.
6. Cero datos inventados: no pongas listas ni umbrales fijos en el código. Si algo depende de configuración que no existe, pregunta.

## Modelo de datos

### `ClassAssignment` (campos nuevos)

| Campo | Tipo | Notas |
|---|---|---|
| `PublishedAtUtc` | `DateTimeOffset?` | Cuándo se publicó realmente |
| `ScheduledAtUtc` | `DateTimeOffset?` | Solo si `Status = Scheduled` |
| `SubmissionType` | enum `AssignmentSubmissionType` | `None=1` (sin entrega), `File=2`, `Text=3`, `FileAndText=4`, `Notebook=5` (en el cuaderno), `Other=6` |
| `SubmissionOtherDescription` | `string?` (máx. 500) | Obligatorio si `SubmissionType = Other`: qué se entrega |
| `AllowLateSubmissions` | `bool` | Default false |
| `AssignedTo` | enum `AssignmentAudience` | `AllClass=1`, `SpecificStudents=2` |
| `PaletteId` | `string?` (máx. 32) | Color de la tarjeta, id de la paleta del frontend (sage, forest, mint, amber, sand, ochre, navy, slate, sky, clay, lavender, rose). Valida solo formato/longitud; no hardcodees la lista en el backend |
| `CreatedByUserId` | `string` | Autor; exponer también `CreatedByName` en la respuesta |

Amplía `AssignmentStatus` con `Scheduled` y `Archived` sin reordenar los valores actuales: `Draft=1, Published=2, Closed=3, Scheduled=4, Archived=5`. Define las transiciones válidas en el dominio: Draft→Published/Scheduled; Scheduled→Published/Draft; Published→Closed; Closed→Published (reabrir)/Archived; Archived→Closed. Una tarea Scheduled pasa a Published sola al llegar `ScheduledAtUtc` (usa el mecanismo de jobs en segundo plano que ya exista en el proyecto; si no hay ninguno, resuélvelo al leer —estado efectivo— y dime qué elegiste).

### Tablas hijas nuevas

- `ClassAssignmentTarget`: `Id`, `AssignmentId`, `StudentId`. Solo se usa si `AssignedTo = SpecificStudents`. Los estudiantes deben estar matriculados en la clase. Índice único `(AssignmentId, StudentId)`.
- `ClassAssignmentAttachment`: `Id`, `PublicId`, `AssignmentId`, `FileName`, `ContentType`, `SizeBytes`, `StorageKey`, `UploadedAtUtc`. Material de apoyo del profesor. Reutiliza el mecanismo de almacenamiento y la cuota del Repositorio (`IStorageQuotaService`, `RepositoryNode`) en vez de inventar otro.
- `ClassAssignmentExtension` (ampliación de plazo): `Id`, `PublicId`, `AssignmentId`, `AppliesTo` (`AllClass`/`SpecificStudents`), `NewDueAtUtc`, `CreatedAtUtc`. Con tabla puente `ClassAssignmentExtensionTarget(ExtensionId, StudentId)` para los específicos. Regla: `NewDueAtUtc` debe ser posterior a `DueAtUtc`. Si un estudiante tiene varias ampliaciones, vale la de fecha más tardía.
- `ClassAssignmentSubmission` (entregas de estudiantes): `Id`, `PublicId`, `AssignmentId`, `StudentId`, `Status` (`Pending`, `Submitted`, `Late`, `Graded`, `ReturnedForRevision`), `TextContent?`, `SubmittedAtUtc?`, `Score?` (decimal), `Feedback?`, `GradedAtUtc?`, más sus archivos en `ClassAssignmentSubmissionFile`. Índice único `(AssignmentId, StudentId)`. Si `AllowLateSubmissions = false`, rechaza entregas después de la fecha límite vigente (incluidas ampliaciones). Si es true, márcalas `Late`. Si `SubmissionType = None` o `Notebook`, no hay entregas en la plataforma: el profesor solo registra nota.
- Si `EvaluationCategoryId` está definido y hay nota, enlázala con `GradeEntry` siguiendo cómo ya se guardan las notas del planillero. Si no es claro cómo, pregúntame antes de decidir.

## Endpoints (bajo `api/v{version}/classes/{classId}`)

Mantén `assignments` como ruta base (compatibilidad). Todos devuelven `ApiResponse<...>`.

| Método y ruta | Qué hace |
|---|---|
| `GET /assignments?status=&search=&sort=` | Lista. `status`: draft, scheduled, published, closed, archived. `sort`: `dueAt` (default), `recent`, `title`. Devuelve `ClassAssignmentResponse` ampliada (ver abajo) con conteos de entregas |
| `GET /assignments/{assignmentId}` | Detalle completo (adjuntos, destinatarios, ampliaciones) |
| `POST /assignments` | Crea. Body con todos los campos nuevos. Valida reglas abajo. Crea el evento de Agenda si hay fecha límite y queda publicada o programada |
| `PUT /assignments/{assignmentId}` | Edita (mismas validaciones). Actualiza el evento de Agenda |
| `DELETE /assignments/{assignmentId}` | Borra solo Draft; si no, responde 409 y que usen archivar |
| `POST /assignments/{assignmentId}/publish` | Draft/Scheduled → Published |
| `POST /assignments/{assignmentId}/schedule` | Body `{ scheduledAtUtc }` (futura) → Scheduled |
| `POST /assignments/{assignmentId}/close` | Published → Closed (cierra entregas) |
| `POST /assignments/{assignmentId}/reopen` | Closed → Published |
| `POST /assignments/{assignmentId}/archive` | Closed → Archived |
| `PUT /assignments/{assignmentId}/targets` | Body `{ assignedTo, studentIds[] }` reemplaza destinatarios |
| `POST /assignments/{assignmentId}/attachments` | `multipart/form-data`, uno o varios archivos. Aplica cuota de almacenamiento |
| `GET /assignments/{assignmentId}/attachments/{attachmentId}` | Descarga (stream, con `X-Workspace-Id`) |
| `DELETE /assignments/{assignmentId}/attachments/{attachmentId}` | Quita adjunto |
| `POST /assignments/{assignmentId}/extensions` | Body `{ appliesTo, studentIds?, newDueAtUtc }` |
| `DELETE /assignments/{assignmentId}/extensions/{extensionId}` | Quita ampliación |
| `GET /assignments/{assignmentId}/submissions` | Entregas por estudiante (todos los destinatarios, incluso los que no entregaron) |
| `PUT /assignments/{assignmentId}/submissions/{studentId}/grade` | Body `{ score?, feedback?, status? }` |

Para que el formulario cree todo de una vez, `POST /assignments` debe aceptar en el mismo body: `targets`, `extensions` y los campos de entrega, y devolver 201 con la tarea creada. Los archivos se suben después con el endpoint de adjuntos usando el id devuelto.

### Body de creación (JSON, camelCase)

```json
{
  "title": "Taller de ecosistemas",
  "description": "Instrucciones…",
  "dueAtUtc": "2026-12-20T23:59:00Z",
  "submissionType": "file",
  "submissionOtherDescription": null,
  "allowLateSubmissions": false,
  "assignedTo": "allClass",
  "studentIds": [],
  "extensions": [{ "appliesTo": "specificStudents", "studentIds": ["…"], "newDueAtUtc": "2026-12-22T23:59:00Z" }],
  "status": "published",
  "scheduledAtUtc": null,
  "paletteId": "sage",
  "maxScore": null,
  "academicPeriodPublicId": null,
  "evaluationCategoryPublicId": null
}
```

Usa los mismos valores en texto (camelCase) para enums, como ya hace el resto de la API.

### Respuesta (`ClassAssignmentResponse` ampliada)

`id` (PublicId), `title`, `description`, `dueAtUtc`, `publishedAtUtc`, `scheduledAtUtc`, `status`, `submissionType`, `submissionOtherDescription`, `allowLateSubmissions`, `assignedTo`, `studentIds`, `attachments[{id,fileName,sizeBytes,contentType}]`, `extensions[{id,appliesTo,studentIds,newDueAtUtc}]`, `paletteId`, `maxScore`, `calendarEventPublicId`, `academicPeriodPublicId`, `evaluationCategoryPublicId`, `createdByName`, `createdAtUtc`, `lastModifiedAtUtc`, y conteos `submissionsCount`, `gradedCount`, `targetCount`.

## Validaciones

- `title` obligatorio, máx. 200. `description` máx. 5000.
- `SubmissionOtherDescription` obligatoria si `submissionType = other`.
- `studentIds` con al menos 1 si `assignedTo = specificStudents`, y todos matriculados en la clase.
- `status = scheduled` requiere `scheduledAtUtc` futura.
- Ampliaciones: `newDueAtUtc` posterior a `dueAtUtc` (si no hay fecha límite, rechaza ampliaciones).
- `maxScore` > 0 si viene.
- Errores en formato `ProblemDetails`, como el resto de la API.

## Entregables y verificación

1. Entidades, enums, configuraciones EF, migración **aplicada** y verificada.
2. Commands/queries/handlers/validators y endpoints de la tabla.
3. Actualizar `Lenio.Api.http` con ejemplos de cada endpoint.
4. Pruebas en `tests/` para dominio (transiciones de estado, ampliaciones, entrega tardía) y para los handlers principales.
5. `dotnet build` y `dotnet test` en verde.
6. Al terminar, entrégame un resumen con las rutas finales, los nombres exactos de campos y cualquier decisión que tomaste, para ajustar el frontend (que hoy usa `types/homeworks.ts` y el hook `useTareas` apuntando a `/api/clases/:claseId/tareas` con mocks).

Si algo no está claro (en especial permisos por rol, ligadura con notas, jobs de publicación programada), pregunta antes de inventar.
