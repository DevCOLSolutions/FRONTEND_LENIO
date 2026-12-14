# Backend: planilla por periodo — estudiantes sin calificar

## Problema

`GET /api/v1/classes/{classId}/gradebook` (`GetClassGradebookGridQuery`) devuelve, para un estudiante al que todavía no se le ha registrado ninguna nota, `finalGrade: 0` e `isPassing: false`. Eso se ve en la interfaz como si el estudiante tuviera 0 y estuviera reprobando, cuando en realidad no se le ha calificado nada.

Origen: en `GetClassGradebookGridQuery.cs` se hace `var finalGrade = calc.Score ?? 0m;` y luego `isPassing = finalGrade >= scheme.PassingScore`.

La sábana anual (`GET /classes/{classId}/gradebook-annual`) ya resuelve esto con `score: null`. Se pide el mismo criterio aquí.

## Cambio solicitado

En `GradebookStudentRowDto` (`EvaluationSchemeResponses.cs`):

- `FinalGrade` pasa de `decimal` a `decimal?`.
- `IsPassing` pasa de `bool` a `bool?`.

Regla, usando el mismo `IGradebookCalculator` que ya se usa:

- Si `calc.Score` es `null` (nada calificado, `GradedWeightPercentage == 0`): `FinalGrade = null`, `IsPassing = null`.
- Si hay al menos una nota: `FinalGrade = calc.Score`, `IsPassing = FinalGrade >= scheme.PassingScore` (comportamiento actual).

No cambiar `GradedWeightPercentage` ni `Cells`.

## Otros lugares a revisar con el mismo criterio

Aplicar la misma regla (null cuando no hay nada calificado, nunca 0 ni "reprobado") en:

- `GET /classes/{classId}/periods/{periodId}/consolidated` (`GetConsolidatedPeriodGradesQuery`): nota final del periodo por estudiante.
- `GET /evaluation-schemes/{schemeId}/students/{studentId}/final-grade` (`CalculateFinalGradeQuery`): nota final y `isPassing`.
- `POST /classes/{classId}/periods/{periodId}/close` (`CloseAcademicPeriodCommand`): al cerrar, un estudiante sin ninguna nota no debe quedar consolidado con 0 ni con nivel de desempeño "Bajo"; guardar la nota como null y sin nivel (`performanceLevel` null), y no asignar descriptor. Si hoy el cierre no lo permite con null, indicar qué restricción de modelo hay y proponer la migración mínima.

Si alguno de estos ya trata el caso correctamente, dejarlo como está y decirlo en el reporte.

## Contrato esperado (ejemplo)

```json
{
  "studentId": "...",
  "fullName": "Ana Pérez",
  "finalGrade": null,
  "isPassing": null,
  "gradedWeightPercentage": 0,
  "cells": [ ... ]
}
```

## Pruebas

- Estudiante sin ninguna nota: `finalGrade` e `isPassing` son `null`.
- Estudiante con una nota parcial: `finalGrade` calculado sobre lo calificado e `isPassing` coherente.
- Estudiante con todo calificado: sin cambios respecto al comportamiento actual.
- Cierre de periodo con un estudiante sin notas: no falla y no genera nivel ni descriptor.

## Al terminar, reportar

- Archivos modificados.
- Si hubo migración.
- Qué endpoints de la sección "Otros lugares" ya cumplían y cuáles se cambiaron.
- Resultado de la suite de pruebas.
