# Prompt para la IA del backend: Lenio Lab, galería de imágenes y biblioteca de secciones (bloque 2)

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, solución `LenioBackend.slnx`, capas `Lenio.Domain`, `Lenio.Application`, `Lenio.Infrastructure`, `Lenio.Api`). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md` y respeta sus reglas.

## Contexto

El bloque 1 de **Lenio Lab** (constructor de documentos: `DocumentTemplate`, versiones y `ClassPlan`) ya está implementado y conectado al frontend. Este es el **bloque 2** y tiene dos partes independientes:

1. **Galería de imágenes**: hoy el constructor guarda las imágenes subidas como data URLs en `localStorage` del navegador. Debe pasar a ser una **carpeta fija del repositorio** del workspace.
2. **Biblioteca de secciones**: hoy las secciones que el usuario guarda desde el lienzo ("Guardar como plantilla") viven en `localStorage`. Deben persistirse en el backend.

Quedan fuera: planes y créditos, el asistente de IA y la calificación automática. No los toques.

## Reglas obligatorias del proyecto

1. Todo cambio de entidad o mapeo necesita migración EF en `src/Lenio.Infrastructure/Persistence/Migrations/` con `[DbContext(typeof(LenioDbContext))]` y `[Migration("...")]`, y ejecútala de inmediato:
   `dotnet ef database update --project src/Lenio.Infrastructure --startup-project src/Lenio.Infrastructure`
   Verifica que tablas y columnas existen antes de terminar.
2. Los `PublicId` generados son en minúsculas y alfanuméricos Base36 (`0-9a-z`).
3. Las entidades protegen su estado: sin setters públicos, cambios por métodos de dominio. Dominio sin dependencias de EF, ASP.NET ni HTTP.
4. Sigue el patrón existente: command/query + handler + validator (MediatR), `ApiResponse.Create(...)`, `HandleFailure(result)`, `[Authorize]`, versión `api/v{version}`.
5. Todo se filtra por workspace (header `X-Workspace-Id`). Nadie ve ni toca datos de otro workspace.
6. Cero datos inventados: no pongas listas, límites ni umbrales fijos en el código. Si un límite no existe en la configuración o en `IStorageQuotaService`, pregúntame antes de decidirlo.
7. Agrega pruebas (dominio y handlers) y verifica que la solución compila y las pruebas pasan.

---

## Parte 1: Galería de imágenes como carpeta fija del repositorio

### Qué quiere el producto

- Existe **una carpeta "Galería" por workspace**, en la raíz del repositorio (`RepositoryNode` de tipo `Folder`, hoy en `src/Lenio.Domain/Entities/RepositoryNode.cs`, con `RepositoryController` en `api/v1/repository`).
- **Todas las imágenes que se suban desde el constructor de Lenio Lab van a esa carpeta**, y solo ahí.
- La carpeta es **fija**: no se puede eliminar, renombrar ni mover, ni mandar a la papelera, por nadie (ni Owner ni Admin). Debe poder distinguirse de las demás para que el frontend la muestre con su icono y sin esas acciones.
- Se **crea al crear el workspace**. Los workspaces que ya existen también deben tenerla (ver "Workspaces existentes").
- Las imágenes viejas que algunos usuarios tengan en otros lugares **no se migran ni se mueven**: no las toques. Solo cuenta lo que se suba desde ahora por el constructor.

### Modelo

Agrega a `RepositoryNode` lo mínimo necesario (con migración):

- Una marca de **carpeta de sistema** (por ejemplo `SystemKey: string?`, con el valor `"gallery"` para esta; nulo en todo lo demás). Un índice único `(WorkspaceId, SystemKey)` cuando `SystemKey` no es nulo, para garantizar una sola galería por workspace.
- Para las imágenes: `ImageWidth` e `ImageHeight` (`int?`) guardados al subir, porque el constructor necesita las dimensiones para dibujar la imagen sin cargarla.
- Un método de fábrica de dominio para la carpeta de sistema (por ejemplo `CreateSystemFolder`) y guardas en `Rename`, `MoveTo`, `SoftDelete` y `UpdateMetadata` que lancen/devuelvan un error de dominio claro si el nodo es de sistema. La eliminación definitiva (`DELETE trash/{id}`, vaciar papelera) también debe rechazarla.
- El nombre visible de la carpeta es "Galería". Pregúntame si el repositorio ya maneja nombres localizados o fijos de otra forma antes de decidirlo.

### Reglas de la carpeta

- Rechaza con error de negocio (409 o el código que use el proyecto para reglas de dominio, mensaje en español) cualquier intento de renombrar, mover, eliminar, restaurar o purgar la galería, y de mover otros nodos **a la raíz con su nombre** si eso rompiera la unicidad.
- Se pueden subir y borrar **imágenes dentro** de la galería con las reglas normales del repositorio (papelera de 30 días, cuota de almacenamiento).
- Dentro de la galería solo se admiten **archivos de imagen**; no se crean subcarpetas ahí ni se mueven documentos u otros archivos a ella desde el repositorio. Rechaza lo contrario.
- `GET repository/nodes` y el resto de consultas existentes deben devolver la carpeta con un campo que la identifique como de sistema (por ejemplo `systemKey`), para que el frontend oculte renombrar/eliminar/mover. No cambies el resto del contrato de `RepositoryNodeResponse`.

### Workspaces existentes y nuevos

- **Nuevos**: en el comando que crea el workspace (`CreateWorkspaceCommand` / su handler), crea la galería en la misma transacción.
- **Existentes**: una migración de datos (o un paso idempotente al arrancar, según el patrón del proyecto; revisa cómo se resolvieron antes otros "backfills") que cree la galería en cada workspace que no la tenga. Debe ser seguro ejecutarla más de una vez.
- Además, `GET repository/gallery` debe **crearla si falta** (idempotente y sin duplicar bajo concurrencia, apoyándote en el índice único), por si un workspace quedó sin ella.

### Endpoints

Bajo `api/v1/repository`, siguiendo el estilo del controlador:

1. `GET repository/gallery` → la carpeta Galería del workspace (como `RepositoryNodeResponse`).
2. `GET repository/gallery/images` → lista paginada de imágenes de la galería, de la más reciente a la más antigua. Cada ítem: `RepositoryNodeResponse` + `imageWidth`, `imageHeight` y lo necesario para pintar una miniatura (mira cómo funcionan hoy `files/{nodeId}/preview` y `download`, y reutiliza ese mecanismo; no inventes otro).
3. `POST repository/gallery/images` (`multipart/form-data`: `file`, `name?`) → sube una imagen a la galería, **sin** `parentId` (el servidor sabe cuál es). Reglas:
   - Solo tipos de imagen. Decide la lista permitida revisando qué soporta el frontend y qué es seguro; **excluye SVG** (riesgo de scripts) salvo que me lo consultes. Valida el contenido real del archivo, no solo el `Content-Type`.
   - Lee el ancho y alto de la imagen y guárdalos. Si no se pueden leer, rechaza el archivo como inválido.
   - Respeta la cuota de almacenamiento del workspace (`IStorageQuotaService`) y el tamaño máximo que ya exista en la configuración. Si no hay un tamaño máximo definido, **pregúntame**.
   - Devuelve 201 con el nodo creado y sus dimensiones.
4. Borrar una imagen usa el `DELETE repository/nodes/{nodeId}` existente (papelera). No dupliques ese endpoint.

### Cómo se referencian las imágenes en los documentos

Hoy los bloques de imagen del constructor guardan la imagen incrustada. Con este cambio guardarán **el `publicId` del nodo de la galería** y el frontend pedirá el archivo al backend. Por eso necesito de ti, en el informe final:

- La **URL/forma exacta** para obtener el contenido de una imagen por su `publicId` (vista previa y descarga), si requiere autenticación por cabecera o puede cargarse en un `<img>`, y si hay URLs firmadas con caducidad.
- Qué pasa cuando la imagen fue enviada a la papelera o eliminada (código de respuesta), para que el frontend muestre un aviso en lugar de una imagen rota.
- Si el contenido de una imagen se puede pedir con los mismos permisos que el documento que la usa (por ejemplo, un docente que imprime una planeación).

No cambies el contenido de los documentos del bloque 1: el frontend se encarga de eso.

---

## Parte 2: Biblioteca de secciones

### Qué es

Una sección es un subárbol de bloques reutilizable (JSON) que el usuario guarda desde el lienzo y luego inserta en otros documentos. El tipo del frontend es:

```
ComponentLibraryItem {
  id, nanoId, nombre, descripcion?,
  scope: "personal" | "organization" | "system",
  category: "general" | "institutional" | "academic" | "administrative" | "quality" | "iso",
  organizationId?, rootNode (subárbol JSON), creadoPor, creadoEn, modificadoEn
}
```

Hoy no hay secciones de sistema: solo las que crea el usuario. **No implementes el alcance `system`**; solo `personal` y `organization`.

### Modelo `LibrarySection` (nombre sugerido; cuida no chocar con nada existente)

- `Id`, `PublicId`, `WorkspaceId`, `Name` (obligatorio, con longitud máxima como en el resto del proyecto), `Description?`.
- `Scope`: `Personal` (solo la ve su autor) u `Organization` (la ven todos los miembros del workspace). Enum serializado como string (`JsonStringEnumConverter` ya configurado).
- `Category`: enum con los seis valores de arriba (`General`, `Institutional`, `Academic`, `Administrative`, `Quality`, `Iso`). Por defecto `General`.
- `Content`: el subárbol como JSON (`jsonb`, igual que el contenido de `DocumentTemplateVersion`; reutiliza su patrón y su `DocumentJsonHelper` si aplica). Valida que sea un objeto JSON y respeta un tamaño máximo razonable según la configuración existente; si no hay, pregúntame.
- Auditoría: `CreatedByUserId`, `CreatedByName` (como en `DocumentTemplate`), `CreatedAtUtc`, `LastModifiedAtUtc`.

### Reglas

- Ver: `Personal` solo su autor; `Organization` cualquier miembro del workspace.
- Crear: cualquier miembro. Puede elegir `Personal` u `Organization`.
- Editar (nombre, descripción, categoría, alcance, contenido), borrar: solo el autor o quien sea Owner/Admin del workspace. 403 si no.
- Un autor puede pasar su sección de `Personal` a `Organization` y viceversa; Admin/Owner solo si es de alcance `Organization`.
- El borrado es definitivo (no hay versiones ni referencias: el frontend copia el contenido al insertar la sección).

### Endpoints (`api/v1/library-sections`)

1. `GET library-sections` → lista paginada (`PagedResultResponse`), con filtros opcionales `scope`, `category`, `search` (nombre y descripción). Solo lo visible para el usuario.
2. `GET library-sections/{sectionId}` → detalle con el contenido.
3. `POST library-sections` → crea (`name`, `description?`, `scope`, `category?`, `content`).
4. `PUT library-sections/{sectionId}` → actualiza; mismo estilo parcial que `UpdateDocumentTemplate` del bloque 1 para metadatos, más `content` opcional.
5. `DELETE library-sections/{sectionId}` → 204.

La lista **no** debe traer el `content` completo de cada sección si es pesado: devuelve un resumen (sin contenido) y deja el contenido para el detalle, o dime si prefieres otra cosa tras revisar el tamaño típico. El frontend necesita el contenido solo al insertar o previsualizar.

---

## Informe final

Al terminar, entrégame:

1. Los **contratos exactos** (rutas, cuerpos, respuestas, códigos de error y sus mensajes) de todo lo nuevo.
2. Lo que pedí confirmar arriba: URL/forma de obtener el contenido de una imagen, comportamiento con imágenes borradas, tipos de imagen permitidos y tamaño máximo (de dónde salieron).
3. Cómo quedó resuelto el "backfill" de la galería en workspaces existentes y cómo lo verificaste (cuántos workspaces tenían y tienen galería).
4. Pruebas agregadas y que la solución compila y pasan.
5. Aviso de que hay que **reiniciar `Lenio.Api`** para cargar las rutas nuevas.
