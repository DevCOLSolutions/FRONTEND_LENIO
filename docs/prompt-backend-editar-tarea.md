# Backend de Tareas: editar, copias conectadas y adjuntar desde el repositorio

Trabajar en `C:\Users\cetit\Desktop\Lenio\backend`, en una rama `feat/tareas-edicion-y-copias` creada desde `dev` actualizado.

Son tres partes en la misma rama, con un commit por parte.

## Parte 1. Editar una tarea y saber quién la editó

### Qué se necesita
La web va a permitir corregir la información de una tarea ya creada y mostrar «Editada el … por …».

### Cambios
1. **`ClassAssignment`:** dos campos nuevos, `EditedAtUtc` (`DateTimeOffset?`) y `EditedByUserId` (`string?`), con su migración.
   No reutilizar `LastModifiedAtUtc`: cambia también al publicar, cerrar o archivar.
2. **Cuándo se llenan:** solo cuando una persona edita el contenido con
   `PUT /classes/{classId}/assignments/{assignmentId}` o `PUT .../assignments/{assignmentId}/targets`.
   No al crear, ni al cambiar de estado, ni al subir adjuntos, ni por cambios que vengan de la planilla.
3. **Respuesta (`ClassAssignmentResponse`, lista y detalle):** `editedAtUtc` y `editedByName` (ambos `null` si nunca
   se editó). El nombre se resuelve igual que `createdByName`, sin una consulta por tarea en la lista.
4. **Qué se puede editar:** solo tareas cuyo estado efectivo sea **borrador**, **programada** o **publicada**. En cerrada o
   archivada, los dos `PUT` responden `409` con código `ClassAssignment.NotEditable` y el mensaje
   «Solo se pueden editar las tareas en borrador, programadas o publicadas.». Lo de la papelera queda como está.
   Antes de cambiarlo, revisar si algo más usa esos comandos (por ejemplo las herramientas de la IA) y avisar.

5. **Vincular después a la planilla:** la web permitirá vincular al editar una tarea que se creó sin planilla (por
   ejemplo, una copiada de otra clase). El `PUT` ya lo hace con `UpdateGradebookLink`, `AcademicPeriodPublicId` y
   `GradebookParentNodeId`: comprobar que funciona en los tres estados editables, con una prueba, y avisar si no.

## Parte 2. Copias conectadas

La web copia una tarea a otras clases. Cada copia es independiente, pero debe saber quiénes son sus «hermanas» para
poder actualizarlas juntas.

1. **`ClassAssignment.CopyGroupId`** (`Guid?`), con índice y en la misma migración. Todas las tareas con el mismo
   valor son copias entre sí. Se guarda un grupo y no «copia de X» para que borrar la original no las desconecte.
2. **Al crear:** `POST .../assignments` acepta `copiedFrom: { classId, assignmentId }` (opcional). El servidor
   comprueba que la tarea de origen es del mismo espacio y que la persona puede verla; si el origen no tiene grupo, se
   lo crea, y la nueva queda en ese grupo. La web nunca envía el identificador del grupo.
3. **Saber cuáles son:** el detalle de la tarea devuelve `copies: [{ classId, className, assignmentId, status }]`,
   sin incluirse a sí misma, sin las de la papelera y solo de clases que la persona puede administrar.
4. **Aplicar a las copias:** la persona elige al guardar «Solo esta» o «Esta y sus copias». El `PUT` de la tarea,
   la subida de adjuntos y el borrado de un adjunto aceptan `applyToCopies` (por defecto `false`).
   **A las copias llega solo lo que se cambió; nada más se toca.**
   - **`PUT`:** comparar lo anterior con lo nuevo en título, instrucciones y forma de entrega (con su descripción), y
     escribir en las copias únicamente los campos que cambiaron. Si no cambió ninguno, no tocarlas.
   - **Subir adjuntos:** se agregan también a cada copia, con su propio archivo en el almacenamiento y control de cuota.
   - **Borrar un adjunto:** en cada copia se borra el de **mismo nombre y tamaño**, si lo tiene. Los adjuntos propios de
     una copia se conservan.
   - **Nunca** se propagan fechas, ampliaciones, estudiantes, planilla, estado ni color.
   - En las copias que se actualicen se llenan `EditedAtUtc`/`EditedByUserId`. Si cambia el título, actualizar el nombre
     en la planilla y en el calendario igual que hace el `PUT`.
   - Las cerradas, archivadas, en papelera o en clases que la persona no administra se saltan; la respuesta dice cuáles
     se actualizaron y cuáles no, y por qué.
   - Si falla a medias, no dejar tareas apuntando a archivos que no existen ni archivos huérfanos.

## Parte 3. Adjuntar un archivo del repositorio

`POST .../assignments/{assignmentId}/attachments/from-repository` con `{ nodeIds: [] }`.

- Cada archivo se **copia** en el almacenamiento (la tarea tiene su propia copia: borrar o cambiar el original del
  repositorio no la afecta).
- Solo archivos (no carpetas ni documentos de Lab) que la persona pueda ver en el repositorio de ese espacio.
- Mismas reglas que la subida normal: cuota, papelera y respuesta.

## Comprobaciones

- Parte 2: crear dos copias deja las tres en un grupo; con `applyToCopies` cambia solo el campo editado, los adjuntos
  propios de una copia se conservan, se saltan las cerradas y no se toca ninguna tarea de otro grupo o espacio.
- Parte 3: copia el archivo, respeta permisos y cuota, y sigue ahí si se borra el original.
- Pruebas: editar borrador, programada y publicada llena los dos campos; publicar o cerrar no los cambia; editar cerrada
  o archivada da 409.
- `dotnet build` y `dotnet test` en verde.
- No subir ni hacer PR: dejar el commit en la rama y responder qué se cambió.
