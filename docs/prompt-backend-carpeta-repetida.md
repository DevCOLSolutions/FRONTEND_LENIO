# Prompt para el backend: carpeta con nombre repetido queda como «Nombre (1)»

Trabaja en una rama nueva del backend, `feat/carpeta-nombre-repetido`, creada desde `dev` (después de `git fetch`). No es una ronda de otra tarea.

## El problema

Al crear una carpeta cuyo nombre ya existe en el mismo lugar, `CreateFolderCommandHandler` responde `409 Repository.DuplicateName`
(«A folder named 'X' already exists in this directory.»). Con los archivos no pasa: `UploadFileCommand` y `PresignedUploadCommands` ya
renombran solos a «nombre (2)», «nombre (3)». Quien crea una carpeta «Talleres» dos veces ve un error en vez de una carpeta nueva,
y es una fricción que no aporta nada: queremos que se comporte como los archivos.

## Qué necesito

1. En `CreateFolderCommandHandler`, cuando ya existe un hermano con el mismo nombre (sin distinguir mayúsculas, como hoy), **no** respondas error:
   crea la carpeta con un sufijo `(n)`.
   - El nombre pedido es «Talleres» y existe: queda «Talleres (1)». Si ya existe también «Talleres (1)», queda «Talleres (2)», y así.
     Ojo: el sufijo de archivos empieza en `(2)`; para carpetas lo queremos en **`(1)`**, así que no reutilices tal cual esa lógica.
   - Comparar sin mayúsculas, igual que hoy, y solo contra hermanos del mismo `parentId` del mismo workspace.
   - Revisa si el chequeo actual ignora los nodos en la papelera (`IsDeleted`): una carpeta eliminada no debe obligar a renombrar.
     Si hoy los cuenta, ajústalo y dímelo en el reporte.
   - Haz la búsqueda del nombre libre en una sola consulta (trae los nombres hermanos que empiezan con el nombre pedido y calcula el primer
     número libre en memoria), no una consulta por intento.
2. La respuesta (`RepositoryNodeResponse`) ya devuelve `Name`: debe traer el **nombre final** (el que quedó guardado). El frontend lo compara con
   el que pidió para avisar «quedó como Talleres (1)». No hace falta un campo nuevo.
3. Aplica lo mismo en los demás lugares donde se crea o renombra una carpeta y hoy se responde `Repository.DuplicateName`:
   - `UpdateFolderCommand` (renombrar): **déjalo como está** (error), porque renombrar a un nombre que ya existe sí es un conflicto que la persona debe resolver. Dime si prefieres otra cosa.
   - `MoveNodeCommand`: igual, déjalo como está.
   Solo cambia la **creación**.
4. Carreras: si dos peticiones crean la misma carpeta a la vez, no debe romperse por un índice único. Si existe un índice único sobre
   (workspace, padre, nombre), captura la violación y reintenta una vez con el siguiente número.
5. Pruebas:
   - Crear «Talleres» dos veces: la segunda se llama «Talleres (1)».
   - Crear «Talleres» tres veces: «Talleres», «Talleres (1)», «Talleres (2)».
   - «talleres» (minúsculas) cuando existe «Talleres»: queda «talleres (1)».
   - Mismo nombre en otra carpeta o en otro workspace: no se renombra.
   - Si la «Talleres» existente está en la papelera: la nueva se llama «Talleres».
   - Renombrar una carpeta a un nombre existente sigue respondiendo `Repository.DuplicateName`.

## Cuando termines

Dime la rama, los commits y qué pasó con el punto de la papelera. El frontend ya usa el campo `name` de la respuesta; no hay que cambiar el contrato.
