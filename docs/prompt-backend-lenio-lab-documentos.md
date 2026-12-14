# Prompt para la IA del backend: Lenio Lab, documentos (bloque 1)

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, solución `LenioBackend.slnx`, capas `Lenio.Domain`, `Lenio.Application`, `Lenio.Infrastructure`, `Lenio.Api`). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md` y respeta sus reglas.

## Objetivo

El frontend tiene **Lenio Lab**, un constructor de documentos (formatos, guías, talleres y tareas) con un lienzo de bloques, versiones y publicación. Además, cada clase diligencia planeaciones a partir de un documento publicado. **Hoy todo vive en `localStorage` del navegador** (documentos, versiones y planeaciones). Implementa el backend para que el frontend deje de usar datos locales. Este prompt cubre solo el **bloque 1: documentos, versiones y planeaciones diligenciadas**. Quedan fuera (no los implementes): galería de imágenes, biblioteca de secciones guardadas, planes y créditos, asistente de IA y calificación automática.

## Punto de partida

Hoy no existe nada de esto en el backend (no hay entidad de plantillas de documentos; `AcademicCalendarTemplate` y `GradingSystemTemplate` son otra cosa, no las reutilices). Crea el módulo nuevo siguiendo el patrón de las features existentes (por ejemplo `Features/Classes`). Nómbralo con un término claro como `DocumentTemplate` / `DocumentTemplateVersion` / `ClassPlan` para no chocar con las plantillas existentes.

## Reglas obligatorias del proyecto

1. Todo cambio de entidad o mapeo necesita migración EF en `src/Lenio.Infrastructure/Persistence/Migrations/` con `[DbContext(typeof(LenioDbContext))]` y `[Migration("...")]`, y ejecútala de inmediato:
   `dotnet ef database update --project src/Lenio.Infrastructure --startup-project src/Lenio.Infrastructure`
   Verifica que tablas y columnas existen antes de terminar.
2. Los `PublicId` generados son en minúsculas y alfanuméricos Base36 (`0-9a-z`).
3. Las entidades protegen su estado: sin setters públicos, cambios por métodos de dominio. Dominio sin dependencias de EF, ASP.NET ni HTTP.
4. Sigue el patrón existente: command/query + handler + validator (MediatR), `ApiResponse.Create(...)`, `HandleFailure(result)`, `[Authorize]`, versión `api/v{version}`.
5. Todo se filtra por workspace (header `X-Workspace-Id`). Un usuario no puede ver ni tocar documentos de otro workspace. Las planeaciones además respetan los permisos de la clase, igual que `ClassesController`.
6. Cero datos inventados: no pongas listas ni umbrales fijos en el código. Si algo depende de configuración que no existe, pregúntame.

## Modelo de datos

### `DocumentTemplate` (el documento)

| Campo | Tipo | Notas |
|---|---|---|
| `PublicId` | string | Es el `nanoId` que usa el frontend en la URL `/forms/{nanoId}`. Base36 en minúsculas |
| `WorkspaceId` | | Dueño |
| `Name` | `string` (máx. 200) | Obligatorio |
| `Description` | `string?` (máx. 1000) | |
| `Category` | `string?` (máx. 100) | Texto libre: "Académico", "ISO", "Convivencia"... No hardcodees una lista |
| `Kind` | enum `DocumentKind` | `Formato=1`, `Guia=2`, `Taller=3`, `Tarea=4`. Default `Formato` para registros sin valor |
| `GenerationStrategy` | enum | `Informativo=1`, `Periodico=2`, `Unico=3` |
| `CreatedByUserId` | `string` | Exponer también `CreatedByName` en la respuesta |
| `CreatedAtUtc`, `LastModifiedAtUtc` | `DateTimeOffset` | `LastModifiedAtUtc` se actualiza al guardar borrador, publicar, renombrar o cambiar tipo |
| `IsDeleted` / `DeletedAtUtc` | | Borrado lógico (ver Eliminar) |

### `DocumentTemplateVersion` (cada versión del contenido)

| Campo | Tipo | Notas |
|---|---|---|
| `PublicId` | string | |
| `TemplateId` | | |
| `VersionNumber` | `int` | 1, 2, 3… consecutivo por documento. Índice único `(TemplateId, VersionNumber)` |
| `Status` | enum | `Draft=1`, `Review=2`, `Approved=3`, `Published=4`, `Archived=5` |
| `Content` | `jsonb` | El árbol de bloques (`root`) tal cual lo manda el frontend. Ver «Contenido» |
| `Canvas` | `jsonb` | Página y diseño: tamaño de hoja, orientación, márgenes, encabezado y pie |
| `Variables` | `jsonb` | Lista de `{ key, label, fuente }`; `fuente` ∈ `institucion, docente, curso, periodo, fecha, estudiante` |
| `CreatedAtUtc`, `CreatedByUserId` | | |
| `PublishedAtUtc?`, `ArchivedAtUtc?` | | |

**Regla de versiones (hoy la hace el frontend; muévela al dominio):**
- Un documento tiene como máximo **un borrador** (`Draft`) y como máximo **una versión publicada** (`Published`).
- Guardar borrador: si existe el borrador, se actualiza su `Content`, `Canvas` y `Variables`; si no existe, se crea uno nuevo con `VersionNumber = max + 1`.
- Publicar una versión: pasa a `Published` con `PublishedAtUtc`; la que estaba publicada antes pasa a `Archived` con `ArchivedAtUtc`.
- Una versión `Published` o `Archived` no se edita nunca. Para cambiar el contenido se vuelve a guardar borrador (que crea otra versión).
- `Review` y `Approved` existen en el enum para el flujo de aprobación futuro (ISO). Por ahora **no implementes** esas transiciones; solo deja los valores y que el API acepte leerlos.

### `ClassPlan` (planeación diligenciada de una clase)

Lo que cada docente completa a partir de la versión publicada de un documento.

| Campo | Tipo | Notas |
|---|---|---|
| `PublicId` | string | |
| `ClassId` | | Debe pertenecer al workspace |
| `TemplateId`, `TemplateVersionId` | | La versión con la que se creó. Debe estar `Published` al crear |
| `Title` | `string` (máx. 200) | |
| `AcademicPeriodId?` | | Periodo de la clase; opcional. Valida que sea de esa clase |
| `Status` | enum | `Pendiente=1`, `EnProgreso=2`, `Finalizada=3` |
| `Values` | `jsonb` | Mapa `nodeId → valor` (ver «Valores») |
| `CreatedAtUtc`, `LastModifiedAtUtc`, `FinishedAtUtc?` | | |

Reglas: una planeación `Finalizada` es de solo lectura (rechaza cambios de `Values`; sí permite reabrirla pasando a `EnProgreso`, lo que borra `FinishedAtUtc`). Al guardar valores en estado `Pendiente`, pasa sola a `EnProgreso`. Además cada clase guarda **cuál es el documento elegido para sus planeaciones** (el frontend lo llama «formato de la clase»): un campo `PlanningTemplateId?` en la clase, o una tabla aparte si es más limpio en el modelo actual; dime cuál elegiste.

## Contenido y valores: qué guardar y qué validar

- `Content`, `Canvas` y `Variables` se guardan como JSON **sin interpretarlos bloque por bloque**: el catálogo de bloques cambia seguido en el frontend y no debe exigir migraciones. Valida solo lo estructural: que sea JSON válido, que `Content` sea un objeto con `type` y `id`, y un tamaño máximo razonable (pídeme el límite si no encuentras una configuración existente; no lo inventes).
- Hay bloques de preguntas (selección, verdadero o falso, completar espacios). Sus respuestas diligenciadas se guardan en `Values` como **texto**: selección única = el id de la opción; selección múltiple = texto JSON con la lista de ids; completar espacios = texto JSON con la lista de respuestas; verdadero o falso = `"verdadero"` o `"falso"`. Por eso `Values` acepta por nodo: texto, número, booleano, nulo, lista de textos o un objeto de firma `{ firmadoPor, fecha, tipo, data }`. Valida el tipo del valor, no su significado.
- Los bloques de pregunta pueden traer dentro de `Content` una **clave de respuestas** (`correctas`, `correcta`, `respuestas`). **Es información del docente: nunca debe viajar a un estudiante.** Hoy el frontend no tiene vista de estudiante para estos documentos, pero deja preparado un endpoint o parámetro que devuelva la versión publicada **sin esos campos** (de modo que cuando haya vista de estudiante no se filtre la clave). Si dudas de cómo hacerlo sin interpretar bloques, propónmelo antes de decidir.

## Endpoints (bajo `api/v{version}`, todos con `ApiResponse<...>` y paginación donde aplique)

| Método y ruta | Qué hace |
|---|---|
| `GET /document-templates` | Lista del workspace. Filtros opcionales `kind`, `search`, `category`; orden por `LastModifiedAtUtc` desc. Cada ítem trae el resumen (id público, nombre, tipo, categoría, autor, fechas, y si tiene versión publicada y/o borrador) **sin** el contenido |
| `POST /document-templates` | Crea el documento **junto con su primera versión borrador** (contenido, canvas y variables iniciales vienen en el cuerpo). Devuelve documento y versión |
| `GET /document-templates/{templateId}` | Un documento por `PublicId` |
| `PUT /document-templates/{templateId}` | Cambia `Name`, `Description`, `Category`, `Kind`, `GenerationStrategy` (todos opcionales) |
| `POST /document-templates/{templateId}/duplicate` | Copia el documento y su versión publicada (o, si no hay, el borrador) como un **nuevo borrador versión 1**, con nombre «{nombre} (copia)». Autor = quien duplica |
| `DELETE /document-templates/{templateId}` | Borrado lógico del documento y sus versiones. Rechaza (409) si hay planeaciones creadas con él; en ese caso el cliente debe poder pedir archivarlo en vez de eliminarlo (propón el campo o endpoint mínimo) |
| `GET /document-templates/{templateId}/versions` | Versiones del documento, de la más nueva a la más vieja, con contenido |
| `GET /document-templates/{templateId}/versions/published` | La versión publicada; 404 con mensaje claro si no hay |
| `PUT /document-templates/{templateId}/draft` | Guardar borrador (regla de versiones). Es el endpoint que se llama al guardar desde el lienzo. Devuelve la versión |
| `POST /document-templates/{templateId}/versions/{versionId}/publish` | Publica esa versión (regla de versiones). Devuelve la versión publicada |
| `GET /classes/{classId}/plans` | Planeaciones de la clase. Filtro opcional `status`, `periodId` |
| `POST /classes/{classId}/plans` | Crea una planeación con `templateId`, `title`, `periodId?`; usa la versión publicada vigente |
| `GET /classes/{classId}/plans/{planId}` | Una planeación con sus valores |
| `PUT /classes/{classId}/plans/{planId}` | Actualiza `Values` (parcial: solo los nodos enviados se reemplazan) y/o `Status`/`Title`. Es el endpoint del autoguardado: el frontend lo llama cada pocos segundos, mantenlo liviano |
| `DELETE /classes/{classId}/plans/{planId}` | Elimina la planeación |
| `PUT /classes/{classId}/planning-template` | Define el documento elegido para las planeaciones de la clase (o lo quita con nulo). Debe tener versión publicada |
| `GET /classes/{classId}/planning-template` | Devuelve el documento elegido y su versión publicada, o vacío |

## Permisos

- Crear, editar, publicar, duplicar y eliminar documentos: quien tenga permiso de gestión académica del workspace (usa el modelo de permisos y roles que ya exista; no inventes roles nuevos. Si no está claro qué permiso aplica, pregúntame).
- Planeaciones: el docente de la clase (y quienes ya gestionan la clase) puede crear y editar las suyas; sigue la misma lógica de acceso que las demás pestañas de la clase.

## Cuota y límites

No implementes límites por plan (eso es otro bloque). Deja un único punto en el handler de crear documento donde después se pueda validar «máximo de formatos del plan», con un comentario `// TODO(plan):`.

## Entrega y verificación

1. Entidades, configuración EF, migración **aplicada** y verificada.
2. Features (commands/queries/handlers/validators) y controlador(es) con las rutas de arriba.
3. Pruebas de dominio para la regla de versiones: un solo borrador, una sola publicada, publicar archiva la anterior, no se edita lo publicado, y numeración consecutiva. Pruebas para planeaciones: finalizada es solo lectura, pasa a «en progreso» al guardar valores.
4. Pruebas de aislamiento por workspace.
5. Al terminar entrégame: la lista de endpoints finales con un ejemplo de cuerpo y respuesta de cada uno, el campo que elegiste para «documento elegido de la clase», cómo resolviste la eliminación cuando hay planeaciones, y todo lo que no pudiste decidir sin preguntarme.
