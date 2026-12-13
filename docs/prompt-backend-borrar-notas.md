# Prompt para el backend: permitir borrar y excusar notas

Contexto: la planilla de calificaciones del frontend guarda notas con `POST /api/v1/evaluation-schemes/{schemeId}/grades/bulk`
(antes el frontend llamaba a rutas inexistentes; ya se corrigió: `.../grades/bulk` y `.../nodes/{nodeId}/grades`).
Guardar notas con valor funciona. **Borrar una nota ya guardada falla con 400** y **no se puede guardar una nota "excusada" sin puntaje**.

## Problema

El frontend envía, para cada celda modificada:

```json
{
  "grades": [
    { "nodeId": "abc123", "studentId": "xyz789", "score": null, "isExcused": false, "feedback": null }
  ]
}
```

`score` va en `null` cuando el docente vacía la celda, y también cuando marca la actividad como excusada (`isExcused: true`, `score: null`).

Pero el backend declara el puntaje como no nulo:

- `BulkGradeItemRequest.Score` es `decimal` (en `EvaluationSchemesController.cs`)
- `RecordGradeRequest.Score` es `decimal`
- `BulkGradeItemDto.Score` es `decimal` (en `BulkRecordGradesCommand.cs`)
- `GradeEntry` recibe `decimal score` y `EvaluationScheme.RecordGrade(...)` lo exige

Resultado real observado:

```
400 Bad Request
request: The request field is required.
$.grades[0].score: The JSON value could not be converted to Lenio.Api.Controllers.BulkGradeItemRequest.
```

## Qué necesito

1. **Puntaje opcional** en `BulkGradeItemRequest`, `BulkGradeItemDto` y `RecordGradeRequest` (`decimal?`).
2. **Regla de dominio** al registrar una nota con `score == null`:
   - Si `isExcused == true`: guardar la entrada como excusada, con puntaje nulo (no cuenta para ningún cálculo).
   - Si `isExcused == false`: significa "borrar la nota". Eliminar la `GradeEntry` existente del estudiante en ese nodo.
     Si no existía, no hacer nada (no es error). Si tiene `feedback` no vacío, conservar la entrada con puntaje nulo en vez de borrarla.
   - Si `score != null`: se mantiene el comportamiento actual (validar el rango `ScaleMin`–`ScaleMax`, error `ScoreOutOfRange`).
   - Una nota excusada con puntaje enviado: ignorar el puntaje y guardar nulo.
3. **Entidad y migración:** `GradeEntry.Score` pasa a `decimal?`. Esto cambia el mapeo, así que hace falta crear y aplicar la migración de EF
   (`dotnet ef database update --project src/Lenio.Infrastructure --startup-project src/Lenio.Infrastructure`). Las filas existentes no cambian.
4. **Respuestas:** `GradeEntryResponse.Score` debe ser `decimal?`. Para las notas borradas, devolver en la lista de resultados solo las entradas
   que quedaron guardadas (las borradas no aparecen), o incluirlas con `score: null` y un campo `deleted: true`; dime cuál eliges para ajustar el frontend.
5. **Lecturas:** revisar todo lo que lea `GradeEntry.Score` (`gradebook`, `final-grade`, resúmenes, exportaciones, informes) para que ignore los
   puntajes nulos y las excusadas: no deben contar como 0 ni entrar en promedios. Si algún cálculo del backend asumía puntaje no nulo, corregirlo.
6. **Validación:** el validador de `BulkRecordGradesCommand` debe seguir exigiendo `NodeId` y `StudentId`, y aceptar `Score` nulo.
7. **Pruebas:** añadir pruebas en `Lenio.Application.Tests` (junto a `BulkRecordGradesValidationTests`) para:
   - puntaje nulo sin excusa borra una entrada existente;
   - puntaje nulo sin excusa sobre una celda vacía no falla;
   - excusada con puntaje nulo se guarda y no cuenta en el cálculo;
   - puntaje fuera de escala sigue devolviendo `ScoreOutOfRange`;
   - borrar en una actividad que es un grupo (no hoja) sigue devolviendo `CannotGradeGroupNode`.

## Criterios de aceptación

- `POST /evaluation-schemes/{id}/grades/bulk` con `score: null, isExcused: false` responde 200 y la nota desaparece en el siguiente `GET .../gradebook`.
- Con `score: null, isExcused: true` responde 200 y la celda aparece excusada en el `gradebook`.
- El mismo comportamiento en `POST /evaluation-schemes/{id}/nodes/{nodeId}/grades`.
- Los endpoints existentes con puntaje numérico no cambian de comportamiento.
- Migración aplicada y compilación sin errores.

## Nota

El repositorio del backend no es un repo git; deja una nota breve de los archivos modificados al terminar.
