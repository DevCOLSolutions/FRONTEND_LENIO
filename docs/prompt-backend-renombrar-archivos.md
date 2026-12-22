# Prompt para el backend: renombrar archivos y documentos del repositorio

Trabaja en una rama nueva del backend, `feat/renombrar-archivos`, creada desde `origin/dev` (haz `git fetch` primero y comprueba con `git log` que la rama incluye el PR #24 de progreso de configuración de la clase, que antes se perdió por salir de un `dev` local viejo). No es una ronda de otra tarea.

## El problema

Hoy solo se pueden renombrar las **carpetas** (`PUT /repository/folders/{folderId}`, `UpdateFolderCommand`). No existe ninguna forma de renombrar un
archivo subido ni un documento, nota o formato creado en Lenio. En el frontend, «Propiedades» de un archivo solo muestra el nombre en lectura porque no hay endpoint.

## Qué necesito

1. Un comando y un endpoint nuevos: **`PUT /repository/nodes/{nodeId}/rename`** con cuerpo `{ "name": "..." }` (`RenameNodeCommand`), que renombra cualquier nodo
   que **no** sea carpeta (`File`, `Document`, `Note`, `Format`). Si el nodo es una carpeta, responde `400 Repository.NotAFile` con el mensaje «Usa la edición de carpetas»
   (las carpetas siguen con `UpdateFolderCommand`).
2. Reglas, en el mismo estilo que `UpdateFolderCommand` (copia su estructura de usuario, workspace, búsqueda y permisos):
   - Mismos permisos que mover o eliminar: `RepositoryAccessHelper.CanMutateNodeAsync`. Nodos de la papelera (`IsDeleted`) → `404`.
   - Nombre: obligatorio, sin espacios sobrantes (`Trim`), máximo 255 caracteres, sin los caracteres `/` y `\`.
   - **La extensión no cambia** en archivos subidos (`File`): el frontend manda el nombre completo, por ejemplo «Planeación.pdf». Si la extensión del nombre nuevo es distinta
     de la que tiene el nodo (sin distinguir mayúsculas), responde `400 Repository.ExtensionChangeNotAllowed` con el mensaje «No se puede cambiar el tipo del archivo». Si la persona
     escribe el nombre sin extensión, agrégale la original en el servidor. En documentos, notas y formatos de Lenio (que no tienen extensión visible) no se valida ni agrega nada.
   - Duplicados: si ya existe un hermano (mismo `ParentId`, mismo workspace, sin eliminar) con el mismo nombre, sin distinguir mayúsculas, responde `409 Repository.DuplicateName`,
     igual que `UpdateFolderCommand`. **No** apliques sufijo `(n)` aquí: renombrar a un nombre que ya existe es algo que la persona debe resolver. Si el nombre nuevo es igual
     al actual, devuelve el nodo sin cambios (no es conflicto con él mismo).
   - Carpetas del sistema o de la clase no entran aquí (son carpetas), pero revisa que ningún archivo de una carpeta protegida (por ejemplo la galería o las de la clase) tenga una regla que impida
     renombrar; si la hay, respétala con el mismo helper que usa `UpdateFolderCommand` y dímelo en el reporte.
3. **Documentos, notas y formatos de Lenio:** revisa si el nombre que ve la persona viene del nodo o de la entidad de plantilla/documento que apunta al nodo (Lenio Lab). Si es la entidad, el
   renombrado debe actualizar **los dos** para que no queden desfasados. Dime qué encontraste antes de decidir.
4. Respuesta: el mismo `RepositoryNodeResponse` que devuelve `UpdateFolderCommand` con el nombre final. Actualiza `LastModifiedAtUtc`.
5. Registra la ruta en el catálogo de aislamiento de rutas (`RouteIsolationCatalog`) igual que las demás, y documenta el endpoint donde estén documentados los de repositorio.
6. Pruebas:
   - Renombrar un archivo subido cambia el nombre y conserva la extensión; sin extensión, se agrega.
   - Cambiar la extensión responde `Repository.ExtensionChangeNotAllowed`.
   - Duplicado en la misma carpeta (con mayúsculas distintas) responde `Repository.DuplicateName`; el mismo nombre en otra carpeta funciona.
   - Nombre igual al actual: respuesta correcta sin error.
   - Renombrar un documento/nota/formato de Lenio funciona y deja los datos coherentes (punto 3).
   - Una carpeta responde `Repository.NotAFile`; un nodo de la papelera responde `404`; otro workspace responde `404`; sin permiso responde el error de permisos.

## Cuando termines

Dime la rama, los commits, qué encontraste en el punto 3 y si hubo reglas de carpetas protegidas. El frontend ya tiene el modal de Propiedades listo y solo falta conectar el campo de nombre
cuando exista el endpoint (`PUT /repository/nodes/{nodeId}/rename`).
