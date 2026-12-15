# Backend: categorías de la agenda

## Contexto
La agenda del docente (`/api/v1/agenda`) hoy clasifica los eventos con el enum fijo `CalendarEventType` (General, Class, Exam, Deadline, Meeting, Holiday, Extracurricular, Personal). Queremos que cada docente tenga **sus propias categorías** (nombre, color, ícono), partiendo de una base inicial que puede editar, y que cada evento pertenezca a una categoría.

No cambiar el enum `CalendarEventType` ni los endpoints existentes: las categorías se suman a lo que ya hay. Todo lo que ya existe debe seguir funcionando.

## 1. Entidad `CalendarEventCategory`
Por espacio de trabajo (`WorkspaceId`), con `PublicId`:

| Campo | Tipo | Notas |
|---|---|---|
| `Name` | string (máx. 60) | obligatorio; único dentro del espacio, sin distinguir mayúsculas |
| `ColorHex` | string | obligatorio; el frontend envía un color de su paleta |
| `Icon` | string? | id de ícono (el frontend usa un catálogo propio) |
| `SortOrder` | int | para ordenar la lista |
| `SystemKey` | string? | `class`, `exam`, `meeting`, `activity`, `personal` en la base inicial; `null` en las que crea el usuario |
| `IsReadOnlySource` | bool | `true` solo para la categoría de lo académico proyectado (clases) |

Un evento tiene `CategoryId` (nullable). Migración incluida (`AddCalendarEventCategories`).

## 2. Base inicial
Cada espacio debe tener, al abrir la agenda por primera vez (crear si faltan, de forma idempotente), estas categorías:

| Nombre | SystemKey |
|---|---|
| Clases | `class` (solo lectura: es lo que proyecta el horario de las clases) |
| Evaluaciones | `exam` |
| Reuniones | `meeting` |
| Actividades | `activity` |
| Personal | `personal` |

- Colores y orden: elegirlos desde la paleta de marca del backend si existe; si no, devolver colores neutros distintos entre sí.
- El docente puede **renombrar, recolorear y reordenar** cualquiera, y **crear** nuevas.
- **No se puede eliminar** la categoría de `SystemKey = "class"` (solo lectura). Las demás sí se pueden eliminar: sus eventos quedan sin categoría (`CategoryId = null`), nunca se borran los eventos.
- Los eventos existentes se asignan a una categoría según su `Type`: Class → `class`, Exam/Deadline → `exam`, Meeting → `meeting`, Extracurricular/General/Holiday → `activity`, Personal → `personal`. Hacerlo en la migración o de forma perezosa al listar.

## 3. Endpoints (todos con `X-Workspace-Id`)
- `GET /api/v1/agenda/categories` → lista ordenada, creando la base inicial si el espacio no la tiene.
- `POST /api/v1/agenda/categories` `{ name, colorHex, icon? }`
- `PUT /api/v1/agenda/categories/{categoryId}` `{ name, colorHex, icon?, sortOrder? }`
- `DELETE /api/v1/agenda/categories/{categoryId}` → 409 con mensaje claro si es la de `class`.

Respuesta de categoría:
```json
{ "id": "…", "name": "Evaluaciones", "colorHex": "#…", "icon": "…", "sortOrder": 1, "systemKey": "exam", "isReadOnlySource": false, "eventsCount": 12 }
```

## 4. Cambios en los endpoints de eventos
- `POST /agenda/events` y `PUT /agenda/events/{id}` aceptan `categoryId?` (public id). Si llega, el `colorHex` del evento puede quedar vacío y se toma el de la categoría; si el cliente manda `colorHex`, respetarlo.
- `CalendarEventResponse` agrega: `categoryId?`, `categoryName?`, `categoryColorHex?`, `isReadOnly` (bool).
  - `isReadOnly = true` para los eventos proyectados desde el horario de las clases (los de id `cls_…`) y cualquier otro de origen académico. Para esos, `categoryId` es el de la categoría `class`.
  - `PUT` y `DELETE` sobre un evento `isReadOnly` responden **403** con mensaje claro.
- `GET /agenda` y `GET /agenda/unified` aceptan filtro opcional `categoryIds` (lista de public ids). Mantener el filtro `type` existente.

## 5. Permisos
Solo el creador del evento puede editarlo/eliminarlo (como hoy). Las categorías son del espacio: las gestiona quien tenga acceso de escritura a la agenda de ese espacio (en un espacio personal, su dueño).

## 6. No hacer
- No usar la palabra "sistema" en textos que lleguen a la interfaz.
- No quemar nombres ni colores en el frontend: el frontend los toma de este endpoint.

## Al terminar
Reportar: rutas y contratos finales, si hubo migración y si es necesario reiniciar la API.
