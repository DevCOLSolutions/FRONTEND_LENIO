# Prompt para el backend: ajustes a la papelera general (segunda ronda)

Contexto: la papelera general (`feat/papelera-general`, ya implementada por ti) se probó en el frontend y salieron dos cosas.
Trabaja sobre la **misma rama** `feat/papelera-general` del backend, en commits nuevos. Nada de lo anterior cambia, solo se ajusta.

## 1. Un año sin clases vivas no se deja eliminar si tiene clases en la papelera

**Lo que pasó:** el docente eliminó las clases de un año (quedaron en la papelera) y luego intentó eliminar el año. Respondió `AcademicYear.HasClasses`
porque `DeleteAcademicYearCommand` cuenta también las clases en la papelera (`IgnoreQueryFilters()`). Para el docente, ese año ya no tiene clases.

**Qué necesito:**

1. `DeleteAcademicYearCommand`: las clases **en la papelera no bloquean** el borrado del año. Solo bloquean las clases vivas (y las inscripciones, como hoy).
   El borrado del año es suave (la fila sigue existiendo), así que la llave foránea de las clases en papelera no se rompe.
2. **Restaurar una clase cuyo año está en la papelera:** responder `409` con un error nuevo `Class.AcademicYearInTrash`
   («Restaura primero el año escolar de esta clase») y no restaurar. Si el año ya fue purgado de verdad, la clase se habría purgado antes
   (ver punto 3); no debería poder pasar, pero si ocurre, responder lo mismo que hoy responda un año inexistente.
3. **Orden de purga:** el trabajo `WorkspaceTrashPurgeBackgroundWorker` debe seguir purgando primero las clases vencidas y **no purgar un año
   que todavía tenga clases en la papelera** (las dejará para la siguiente pasada). Lo mismo para `DELETE /trash/academicYear/{id}`
   (eliminar un año definitivamente a mano): si aún tiene clases en la papelera, `409` con `AcademicYear.HasTrashedClasses`
   («Antes elimina definitivamente las clases de este año o espera a que se borren»).
4. Pruebas: año con solo clases en papelera se puede eliminar; la clase no se restaura mientras su año esté en la papelera;
   restaurar el año primero y luego la clase funciona; purgar el año a mano con clases en papelera responde `HasTrashedClasses`.

## 2. La papelera debe mandar con qué pintar cada elemento

El frontend quiere mostrar cada elemento con su color y su ícono (la clase con su color e ícono, el archivo según su extensión, la carpeta con su color).
`TrashItemResponse` hoy solo trae nombre y contexto. **Añadir campos opcionales** (nulos cuando no apliquen), sin quitar ni renombrar los actuales:

| Campo | Para qué tipo | Valor |
| --- | --- | --- |
| `nodeType` | `repositoryNode` | El tipo del nodo tal como lo guarda `RepositoryNode` (`Folder`, `File`, `Document`, `Note`, `Format`) |
| `paletteId` | `class`, `classAssignment`, `repositoryNode` (carpetas) | Id de la paleta de Lenio (por ejemplo `sage`) |
| `colorHex` | `class`, `classAssignment`, `repositoryNode` (carpetas) | Color en hex si no hay `paletteId` |
| `iconId` | `class` | `IconId` de la clase (por ejemplo `lucide-book-open`) |
| `mimeType` | `repositoryNode` (archivos) | Tipo MIME del archivo |
| `extension` | `repositoryNode` (archivos) | Extensión sin punto, como la guarda el nodo; si no existe, derivarla del nombre |
| `origin` | `repositoryNode` | `lenio` si lo creó la app (documentos, notas, formatos) y `upload` si lo subió una persona, igual que en el listado del repositorio |

- Para `classAssignment`, `paletteId`/`colorHex` son los de **su clase**.
- Para `academicYear` no hace falta ninguno.
- Reutiliza cómo `GetRepositoryNodesQuery` y la lista de clases arman estos mismos datos; no inventes otra forma de resolver el color.

Pruebas: `GET /trash` devuelve los campos para cada tipo (una clase con su `paletteId` e `iconId`, un archivo con `extension` y `mimeType`, una carpeta con `nodeType = Folder`).

## Criterios de aceptación

- `dotnet build` y todas las pruebas pasan.
- Se puede eliminar un año cuyas clases están todas en la papelera.
- Una clase no se restaura si su año sigue en la papelera, y el mensaje dice qué hacer.
- Un año con clases en la papelera no se purga solo.
- `GET /trash` trae los campos nuevos y los ya existentes no cambian.

## Qué me tienes que reportar al terminar

Los nombres exactos de los errores nuevos, un ejemplo real de `GET /trash` con una clase, un archivo y una carpeta, y cualquier decisión distinta a lo pedido.
