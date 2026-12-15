# Prompt para la IA del backend: favoritos

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md` y respeta sus reglas. Estamos en desarrollo: no hace falta migrar datos.

## Objetivo

Cada persona puede marcar como **favoritos** clases, archivos/carpetas del repositorio y documentos de Lenio Lab. El frontend los muestra en el sidebar como una lista (⭐ Favoritos). Hoy no existe nada de esto en el backend.

Los favoritos son **personales**: cada usuario tiene los suyos dentro de cada workspace. No se comparten ni los ve nadie más.

## Reglas obligatorias del proyecto

1. Todo cambio de entidad o mapeo necesita migración EF en `src/Lenio.Infrastructure/Persistence/Migrations/` con `[DbContext(typeof(LenioDbContext))]` y `[Migration("...")]`, y ejecútala de inmediato: `dotnet ef database update --project src/Lenio.Infrastructure --startup-project src/Lenio.Infrastructure`. Verifica que la tabla existe antes de terminar.
2. Los `PublicId` generados son minúsculas alfanuméricas Base36 (`0-9a-z`).
3. Las entidades protegen su estado: sin setters públicos, cambios por métodos de dominio; el dominio no depende de EF, ASP.NET ni HTTP.
4. Sigue el patrón existente: command/query + handler + validator (MediatR), `ApiResponse.Create(...)`, `HandleFailure(result)`, `[Authorize]`, versión `api/v{version}`.
5. Todo se filtra por workspace (`X-Workspace-Id`) y por usuario. Nadie puede ver ni tocar favoritos de otra persona.
6. Cero datos inventados: no pongas listas fijas en el código si pueden venir de la base.

## Modelo

`Favorite`:

| Campo | Notas |
|---|---|
| `Id` | clave interna |
| `UserId` | quien lo marcó |
| `WorkspaceId` | workspace donde lo marcó |
| `TargetType` | enum `FavoriteTargetType`: `Class=1`, `RepositoryNode=2`, `DocumentTemplate=3` |
| `TargetPublicId` | `PublicId` del elemento marcado |
| `CreatedAtUtc` | cuándo se marcó |

Índice único `(UserId, WorkspaceId, TargetType, TargetPublicId)`. No hace falta clave foránea al elemento (apunta a tres tablas distintas); la limpieza se hace por lógica (ver abajo).

## Rutas (`FavoritesController`, `api/v{version}/favorites`)

### `GET favorites`
Devuelve los favoritos de la persona en el workspace, del más reciente al más antiguo. Cada elemento ya trae lo necesario para pintar el sidebar sin pedir otras listas:

```json
{
  "type": "class",
  "targetPublicId": "rkpylfppupe2",
  "name": "Ciencias Naturales 6°",
  "subtitle": "Sexto · 2026 - 2027",
  "kind": null,
  "color": "sage",
  "icon": "book-open",
  "mimeType": null,
  "fileExtension": null,
  "createdAtUtc": "2026-12-14T15:00:00Z"
}
```

- `type`: `"class"`, `"repository-node"` o `"document-template"` (kebab-case, en minúsculas).
- `name`: nombre actual del elemento.
- `subtitle`: texto corto opcional (en clases, grado y año; en archivos, `null` está bien).
- `kind`: en `repository-node`, `"folder"` o `"file"`; en `document-template`, la `DocumentKind` como `"format"`, `"guide"`, `"workshop"`, `"task"`; en clases, `null`.
- `color` e `icon`: los guardados en el elemento (clases y carpetas los tienen); `null` si no aplica.
- `mimeType` y `fileExtension`: solo en archivos.
- **No devuelvas** favoritos cuyo elemento ya no exista, esté en la papelera, esté archivado o la persona ya no pueda ver (por ejemplo, una clase a la que ya no pertenece). No los borres por eso al listar: basta con no devolverlos.

### `PUT favorites`
Cuerpo: `{ "type": "class" | "repository-node" | "document-template", "targetPublicId": "…" }`.
- **Idempotente**: marcar dos veces lo mismo no falla ni duplica.
- Valida que el elemento existe, es del workspace y la persona tiene permiso de verlo (en clases, igual que `ClassesController`; en documentos, el mismo permiso de lectura de `DocumentTemplatesController`; en nodos, el del repositorio). Si no, `404` con el error de dominio habitual.
- Devuelve el favorito ya con la misma forma del `GET`.

### `DELETE favorites/{type}/{targetPublicId}`
Quita el favorito. Idempotente: si no existía, responde igual de bien (204).

## Limpieza

- Al eliminar definitivamente una clase, un nodo (también al vaciar la papelera) o un documento, borra sus filas de `Favorite` (de todos los usuarios).
- Al borrar un workspace o sacar a un usuario del workspace, borra sus favoritos de ese workspace.

## Pruebas y entrega

- Pruebas de: marcar y listar (orden más reciente primero); marcar dos veces no duplica; quitar; quitar algo que no estaba; los datos del `GET` por cada uno de los tres tipos; no aparecen favoritos de otro usuario ni de otro workspace; un elemento en la papelera o archivado no se devuelve; marcar algo de otro workspace o sin permiso responde 404; eliminar el elemento limpia sus favoritos.
- Migración EF ejecutada y tabla verificada.
- Al terminar, dime: las rutas finales, un ejemplo real del `GET` con uno de cada tipo, y qué valores usas en `color` e `icon` para clases y carpetas (el frontend los usa tal cual).
