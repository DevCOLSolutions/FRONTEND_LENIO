# Prompt para el backend: papelera general de la app

Contexto: hoy Lenio tiene papeleras sueltas. El **repositorio** y las **tareas de clase** ya tienen papelera con restaurar, eliminar definitivo y purga automática a los 30 días.
Las **clases** se archivan y, al "eliminar" una archivada, se borran para siempre (sin vuelta atrás). Los **años escolares** se borran directo, también sin vuelta atrás.
Se quiere una **papelera general**: una sola pantalla (Ajustes del espacio → Papelera) donde el dueño o un administrador ve y restaura lo eliminado.

Decisiones ya tomadas con el producto (no reabrir):

- Primera versión: lo que ya tiene papelera (archivos del repositorio y tareas de clase) **más clases y años escolares**.
- La pantalla es solo para **dueño y administradores** del espacio.
- Tiempo de conservación: **30 días**, el mismo que ya usan el repositorio y las tareas (`DefaultTrashRetentionDays`). No inventar otro número: reutilizar la constante.
- Por esta tarea, además, **un año escolar vacío se puede eliminar aunque sea el activo** (hoy se rechaza con `AcademicYear.CannotDeleteActive`). Ver sección 1.

## Qué necesito

### 1. Años escolares con borrado suave

1. `AcademicYear` gana `DeletedAtUtc`, `DeletedByUserId` y `PurgeScheduledAtUtc` (nulos). Migración de EF.
2. `DELETE /academic-years/{id}` (`DeleteAcademicYearCommand`) deja de borrar de la base y pasa a **mandar a la papelera** (borrado suave). Mantener las reglas actuales de que **no tenga clases ni inscripciones** (`AcademicYear.HasClasses`, `AcademicYear.HasEnrollments`).
3. **Quitar** `AcademicYear.CannotDeleteActive` **solo cuando el año está vacío** (sin clases ni inscripciones, que ya se exige). Si el año eliminado era el activo, el espacio queda sin año: `Workspace.ActiveAcademicYear = 0`, igual que cuando se omite el año en el onboarding. Invalidar la caché del espacio como lo hace hoy el cambio de año activo.
4. Un año en la papelera **no aparece en ningún listado ni consulta** (años, selectores, agenda, repositorio, herramientas de IA en `BuiltInReadOnlyTools`, etc.) y **no cuenta para la unicidad del nombre**: se puede crear otro año con el mismo nombre mientras el anterior está en la papelera.
5. Las carpetas de sistema del año en el repositorio: como hoy, se eliminan al eliminar el año (está vacío). Al restaurar, se recrean con la misma lógica con la que se crean al crear un año.
6. **Restaurar** un año: vuelve en estado `Planning` (nunca activo). Si ya existe otro año vivo con el mismo nombre, responder 409 con `AcademicYear.NameAlreadyExists` y no restaurar.

### 2. Clases con borrado suave

1. Hoy `DeleteClassCommand` archiva si la clase está activa, y si ya está archivada la **borra con todo** (evaluaciones, notas, asistencia, tareas, eventos…). Cambiar el **segundo paso**: en vez de borrar, la clase pasa a la papelera (`DeletedAtUtc`, `DeletedByUserId`, `PurgeScheduledAtUtc`; migración).
2. Una clase en la papelera no aparece en ningún listado, agenda, repositorio ni herramienta de IA, y sus datos **no se tocan** mientras esté ahí.
3. **Restaurar** una clase: vuelve **archivada** (el estado seguro desde el que se podía eliminar), con su carpeta del repositorio en la ubicación de archivadas. Desde ahí el docente puede desarchivarla como hoy.
4. La purga definitiva (ver sección 4) ejecuta **la misma lógica de borrado en cascada que existe hoy** en `DeleteClassCommand`; no duplicarla: extraerla a un servicio reutilizable.

### 3. Endpoints de la papelera general

Nuevo controlador (por ejemplo `TrashController`, ruta `api/v1/trash`). Todos exigen `X-Workspace-Id` y rol **dueño o administrador**; para cualquier otro rol, `403`.

| Método | Ruta | Qué hace |
| --- | --- | --- |
| `GET` | `/trash` | Lista todo lo eliminado del espacio, ordenado por fecha de eliminación (más reciente primero) |
| `POST` | `/trash/{kind}/{id}/restore` | Restaura un elemento |
| `DELETE` | `/trash/{kind}/{id}` | Elimina definitivamente un elemento |

`kind` es uno de: `academicYear`, `class`, `classAssignment`, `repositoryNode`. Otro valor → `404`/`400` con un error de validación claro.

Cada elemento de `GET /trash`:

```json
{
  "kind": "class",
  "id": "abc123",
  "name": "Matemáticas 6°A",
  "context": "Clase archivada",
  "deletedAtUtc": "2026-12-18T15:00:00Z",
  "purgeScheduledAtUtc": "2027-01-17T15:00:00Z",
  "daysRemaining": 30,
  "deletedBy": { "id": "u1", "name": "Ana Pérez" }
}
```

- `context` es un texto corto para ubicar el elemento: para una tarea, el nombre de su clase; para un archivo, su ruta original; para un año, «Año escolar»; para una clase, «Clase».
- Para `classAssignment` y `repositoryNode` **reutilizar los comandos y consultas que ya existen** (`RestoreClassAssignment`, `PermanentDeleteClassAssignment`, `RestoreTrashNode`, `PurgeTrashNode`, `GetTrashNodes`); no duplicar su lógica ni cambiar sus rutas actuales (el repositorio y las tareas siguen usándolas).
- **Visibilidad del repositorio:** los archivos del repositorio pueden ser de otras personas. Que `GET /trash` muestre solo lo que hoy muestra `GetTrashNodes` para quien llama, **sin ampliar** lo que cada quien puede ver. Si encuentras que ampliarlo es necesario para que el dueño vea todo, **no lo hagas** y cuéntamelo.
- Los mismos errores de siempre (`404` si el id es de otro espacio, como en el resto de la API).

### 4. Purga automática

Un servicio en segundo plano para años y clases, con el mismo patrón que `RepositoryTrashPurgeBackgroundWorker` y `ClassAssignmentTrashPurgeBackgroundWorker`: borra definitivamente lo que pasó su `PurgeScheduledAtUtc`. Registrarlo en `DependencyInjection.cs`.

### 5. Revisar lecturas

Ninguna consulta debe devolver años ni clases en la papelera. Buscar usos de `Classes`, `AcademicYears` y las colecciones relacionadas en consultas, agenda, repositorio, estadísticas, exportaciones y `BuiltInReadOnlyTools`, o usar un filtro global de EF si encaja con cómo está hecho hoy el aislamiento. Si usas un filtro global, que el listado de la papelera lo ignore explícitamente.

### 6. Pruebas

En `Lenio.Application.Tests` (y, para los endpoints, donde estén las pruebas de integración), como mínimo:

- eliminar un año vacío lo manda a la papelera y deja de aparecer en listados;
- eliminar el año activo vacío deja el espacio con `ActiveAcademicYear = 0`;
- un año con clases o inscripciones sigue rechazándose;
- restaurar un año lo deja en `Planning`; con nombre repetido responde `AcademicYear.NameAlreadyExists`;
- eliminar una clase archivada la manda a la papelera (no la borra) y sus datos siguen ahí;
- restaurar una clase la deja archivada;
- la purga borra con cascada solo lo vencido;
- `GET /trash` lista las cuatro clases de elementos, y un miembro que no es dueño ni administrador recibe `403`;
- el id de un elemento de otro espacio responde como inexistente.

**Todo endpoint nuevo con id se registra en `RouteIsolationCatalog` (backend) o las pruebas de aislamiento fallan** (ver el catálogo de funcionalidades, sección Plataforma).

## Criterios de aceptación

- `dotnet build` y todas las pruebas pasan (hoy son 1072).
- Eliminar un año vacío, incluido el activo, funciona, y se puede restaurar desde `/trash`.
- Eliminar una clase archivada ya no pierde datos: se puede restaurar durante 30 días.
- Las papeleras actuales del repositorio y de las tareas siguen funcionando igual.
- La migración se aplica sin tocar las filas existentes.

## Qué me tienes que reportar al terminar

Las rutas finales, un ejemplo real de respuesta de `GET /trash` (uno por cada `kind`), los nombres exactos de los errores nuevos y cualquier decisión que hayas tomado distinta a lo pedido (por ejemplo, si encontraste un problema de visibilidad con los archivos del repositorio). Con eso construyo la pantalla del frontend.
