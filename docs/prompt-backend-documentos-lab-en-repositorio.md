# Prompt para el backend: los documentos de Lenio Lab viven también en el repositorio

Lee primero el informe `docs/auditoria-documentos-lab-en-repositorio.md` (rama `docs/auditoria-lab-en-repositorio`): este prompt implementa su **opción A, nodo-índice**, con las decisiones de producto de abajo.

Crea la rama `feat/documentos-lab-en-repositorio` desde la **punta de `feat/renombrar-archivos`** (que ya incluye el PR #24 de progreso de la clase y `RenameNodeCommand`, del que depende esta tarea) y dime en el reporte
si `feat/renombrar-archivos` ya estaba mezclada en `dev` para que el usuario sepa en qué orden mezclar. Sin push.

## Contexto y reglas del juego

- El sistema está desplegado pero **todavía no tiene usuarios ni datos reales**: lo que hay son datos de prueba que se pueden borrar. **No** escribas script de relleno (backfill) ni compatibilidad hacia atrás. Elige siempre lo mejor a largo plazo.
  Una sola defensa: si existe algún `DocumentTemplate` sin nodo, Lab debe seguir funcionando con él (simplemente no aparece en el repositorio).
- Los `ClassPlan` (planeaciones diligenciadas) **no** entran al repositorio; siguen dentro de su clase, sin cambios.

## Decisiones de producto (ya tomadas)

1. **Documentos archivados:** no salen en el listado normal de una carpeta; se ven en una sección propia, «Archivados», como filtro del repositorio.
2. **Permisos:** un documento de Lab sigue la regla de Lab, también desde el repositorio: solo quien lo creó, o un propietario o administrador (`CanManageTemplate`), puede moverlo, renombrarlo, archivarlo o mandarlo a la papelera.
   Compartido, el destinatario lo ve en **solo lectura** en el lienzo y puede **hacer su propia copia**.
3. **Favoritos:** una sola identidad, la del repositorio (`repository-node`). Se elimina el tipo de favorito `document-template`.
4. **Cuota de almacenamiento:** los documentos de Lab no cuentan (`SizeInBytes = 0`): ya tienen su tope por plan. Nombres repetidos: al crear, sufijo «(1)», «(2)»; al renombrar o mover a un nombre que ya existe, `409 Repository.DuplicateName`.

## Qué necesito

1. **Modelo.** `RepositoryNode.DocumentTemplateId` (`Guid?`, FK a `DocumentTemplate` con `OnDelete.Restrict`, índice único filtrado `IS NOT NULL` para que sea 1:1) y `RepositoryNode.CreateDocument(...)` con `Type = NodeType.Document`, `SizeInBytes = 0`.
   Valida siempre que nodo y plantilla sean del mismo `WorkspaceId`. Iguala el tope del nombre: `DocumentTemplate.Name` pasa de 200 a 255, como `RepositoryNode.Name` (migración).
2. **Crear.** `POST /document-templates` acepta `parentNodePublicId` opcional (la carpeta abierta en el repositorio; si falta, el documento nace en la raíz) y crea plantilla y nodo en **la misma transacción**, con sufijo «(n)» si el nombre ya existe en esa carpeta.
   La respuesta incluye `repositoryNodePublicId`. Lo mismo para duplicar un documento. Verifica que el destino no sea la carpeta Galería (`SystemKey = "gallery"`): ahí no se crean ni se mueven documentos (en `MoveNodeCommand` tampoco). La carpeta de una clase, o «Compartido con estudiantes», sí vale como destino.
3. **Nombre sincronizado.** Renombrar un nodo `Document` (`RenameNodeCommand`) actualiza también `DocumentTemplate.Name`, y renombrar desde Lab (`UpdateDocumentTemplateCommand`) actualiza el nodo, en una transacción. Un servicio de aplicación único coordina esto (propuesto: `DocumentRepositorySyncService`) y lo usan todos los comandos de más abajo; nada de duplicar la lógica.
   Si el renombrado desde Lab choca con otro nombre de la misma carpeta, responde `409 Repository.DuplicateName`.
4. **Papelera.** Mandar un nodo `Document` a la papelera (`DeleteNodeCommand`) marca nodo y plantilla borrados; **si la plantilla tiene `ClassPlan`s** responde `409 DocumentTemplate.HasClassPlans` con un mensaje claro
   («Este documento tiene planeaciones; archívalo en vez de eliminarlo»). Agrega `DocumentTemplate.Restore()` y haz que restaurar (`RestoreTrashNodeCommand`) restaure los dos. Borrar definitivamente y la purga automática
   (`PurgeTrashNodeCommand`, `EmptyTrashCommand`, `RepositoryTrashPurgeBackgroundWorker`) eliminan los dos, respetando la restricción de `ClassPlan` y limpiando favoritos. `GetWorkspaceTrashQuery` y `GetTrashNodesQuery` deben mostrar el documento como origen «lenio».
5. **Archivados.** Archivar o desarchivar en Lab (`ArchiveDocumentTemplateCommand`, `UnarchiveDocumentTemplateCommand`) se refleja en el listado del repositorio sin duplicar el estado (derívalo con un join a la plantilla, no una columna nueva).
   - Los listados normales (`GET /repository/nodes`, recientes, búsqueda, contadores de hijos) **excluyen** los documentos archivados.
   - Un filtro nuevo en `GET /repository/nodes`, por ejemplo `?archived=true` (diséñalo igual que los filtros que ya existan), devuelve solo los documentos archivados del workspace, **aplanados** (sin importar la carpeta) y con su carpeta de origen en la respuesta, para la sección «Archivados».
6. **Permisos y compartir.** En `MoveNodeCommand`, `RenameNodeCommand`, `DeleteNodeCommand` y en archivar/desarchivar, un nodo `Document` exige además `CanManageTemplate`. Haz que los endpoints de lectura de `DocumentTemplatesController` (`GET {templateId}` y lo necesario para abrir el lienzo en solo lectura)
   acepten a quien tenga acceso de lectura por un `RepositoryShare` o `RepositoryShareLink` del nodo (`RepositoryAccessHelper.HasReadAccessAsync`), aunque no sea miembro del workspace, y que escribir siga exigiendo ser quien lo creó o propietario/administrador.
   Quien lo tiene compartido puede **duplicarlo** a su propio espacio (revisa si ya existe un comando de duplicar: reutilízalo y deja claro a qué workspace y carpeta va la copia; si hay una limitación del plan, que el error sea claro).
7. **Favoritos.** Elimina `FavoriteTargetType.DocumentTemplate` y sus rutas y datos (son datos de prueba; incluye una migración que borre esos favoritos). Los documentos se marcan como favoritos con el tipo `repository-node` y el id de su nodo.
8. **Respuestas.** Agrega a `RepositoryNodeResponse`, `SharedNodeResponse`, `RecentNodeResponse` y `TrashItemResponse` estos campos opcionales: `documentTemplateId` (el `PublicId` de la plantilla, para abrir el lienzo),
   `documentKind` (`"formato" | "guia" | "taller" | "tarea"`), `isArchived`. Lista exactamente cómo quedan para que el frontend los use.
9. **Documentación y aislamiento.** Actualiza `RouteIsolationCatalog` y `docs/RESUMEN_SISTEMA_Y_ENDPOINTS.md` con las rutas nuevas o cambiadas.
10. **Pruebas** (en el estilo de las existentes):
    - Crear un documento en una carpeta crea el nodo; nombre repetido da «(1)»; en la Galería se rechaza.
    - Renombrar desde el repositorio cambia el nombre en la plantilla, y desde Lab en el nodo; el conflicto responde `DuplicateName`.
    - Papelera: con `ClassPlan` responde `HasClassPlans`; sin él, manda, restaura y purga los dos.
    - Archivar: sale del listado normal, aparece con `?archived=true`, y vuelve al desarchivar.
    - Permisos: otro miembro que no sea quien lo creó, ni propietario o administrador, no puede mover, renombrar, archivar ni eliminar; quien lo tiene compartido en solo lectura lee y duplica, pero no escribe.
    - Favoritos con `repository-node` sobre un documento; el tipo viejo ya no existe.
    - Cuota: crear documentos no cambia el uso de almacenamiento.
    - Aislamiento: cada ruta nueva o cambiada no cruza workspaces.

## Cuando termines

Dime la rama y los commits, si `feat/renombrar-archivos` ya estaba en `dev`, los campos exactos de respuesta y de filtro (punto 8 y 5), cualquier decisión que tuviste que tomar por tu cuenta y qué quedó pendiente. Después de esto el frontend:
muestra los documentos en el repositorio, los abre en el lienzo, agrega el filtro «Archivados» y usa los avisos nuevos.
