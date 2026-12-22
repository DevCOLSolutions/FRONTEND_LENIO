# Backend: editar una tarea y saber quién la editó

Trabajar en `C:\Users\cetit\Desktop\Lenio\backend`, en una rama `feat/editar-tarea` creada desde `dev` actualizado.

## Qué se necesita
La web va a permitir corregir la información de una tarea ya creada y mostrar «Editada el … por …».

## Cambios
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

## Comprobaciones
- Pruebas: editar borrador, programada y publicada llena los dos campos; publicar o cerrar no los cambia; editar cerrada
  o archivada da 409.
- `dotnet build` y `dotnet test` en verde.
- No subir ni hacer PR: dejar el commit en la rama y responder qué se cambió.
