# Prompt backend: sábana anual de valoraciones (endpoint ligero)

## Contexto

En **Valoraciones** de una clase hay una vista **Sábana anual**: una fila por estudiante, una columna por periodo con su nota final, la definitiva anual ponderada y el promedio del grupo.

Hoy el frontend la arma así: por **cada periodo** llama a `GET /classes/{classId}/gradebook?periodId={periodId}` (la cuadrícula completa: todas las columnas del esquema y **todas las celdas** de todos los estudiantes) y de ahí solo usa `finalGrade` y `gradedWeightPercentage` de cada estudiante. Con 40 estudiantes, 4 periodos y 30 actividades por periodo son 4 consultas pesadas (cada una con `Include` de nodos y notas) y ~5000 celdas descargadas para leer 160 números. Además el frontend recalcula la definitiva anual y las estadísticas.

Necesitamos **un solo endpoint** que devuelva ya consolidada la sábana anual, con el mismo cálculo de nota final que usa la cuadrícula de un periodo (no duplicar la lógica).

## Endpoint nuevo

`GET /api/v1/classes/{classId}/gradebook-annual`

- Header `X-Workspace-Id` como el resto. Mismos permisos que `GET /classes/{classId}/gradebook`.
- Sin parámetros: siempre devuelve **todos los periodos** de la clase.

### Respuesta (camelCase, dentro de `ApiResponse` como el resto)

```json
{
  "classId": "rkpylfppupe2",
  "scaleMin": 1.0,
  "scaleMax": 5.0,
  "passingScore": 3.0,
  "decimalPlaces": 1,
  "periods": [
    { "id": "zvol4bfbwc6l", "name": "Semestre 1", "periodNumber": 1, "weightPercentage": 50, "isClosed": false, "schemeId": "abc123" },
    { "id": "k2m9x0q1", "name": "Semestre 2", "periodNumber": 2, "weightPercentage": 50, "isClosed": false, "schemeId": null }
  ],
  "students": [
    {
      "studentId": "83xh83q9852z",
      "firstName": "JUAN DAVID",
      "lastName": "ACOSTA RAMÍREZ",
      "fullName": "JUAN DAVID ACOSTA RAMÍREZ",
      "studentCode": "EST-0044",
      "periodGrades": [
        { "periodId": "zvol4bfbwc6l", "score": 3.8, "isPassing": true, "gradedWeightPercentage": 100.0 },
        { "periodId": "k2m9x0q1", "score": null, "isPassing": false, "gradedWeightPercentage": 0.0 }
      ],
      "annualScore": 3.8,
      "isPassing": true,
      "evaluatedWeightPercentage": 50.0
    }
  ],
  "periodAverages": { "zvol4bfbwc6l": 3.4, "k2m9x0q1": null },
  "annualClassAverage": 3.4,
  "stats": { "totalStudents": 20, "passingCount": 14, "failingCount": 6, "passingPercentage": 70 }
}
```

Reglas:

1. **Estudiantes**: los matriculados con `Status == Active` (igual que la cuadrícula), ordenados por `LastName`, luego `FirstName`.
2. **Escala** (`scaleMin`, `scaleMax`, `passingScore`, `decimalPlaces`): la de la clase (la misma que usa `grading-setup`). Si los periodos tuvieran esquemas con escalas distintas, usar la de la clase.
3. **`periods`**: todos los `ClassAcademicPeriods` de la clase ordenados por `PeriodNumber`. `schemeId` es el esquema de evaluación del periodo, `null` si todavía no tiene.
4. **`periodGrades`**: siempre un elemento por periodo y estudiante (aunque el periodo no tenga esquema). La nota es **exactamente** la `finalGrade` que hoy calcula `GetClassGradebookGridQuery` para ese periodo (incluida la regla de renormalizar cuando hay celdas exoneradas y la exclusión de nodos eliminados). `gradedWeightPercentage` también sale de ese cálculo.
5. **`score`**: `null` cuando `gradedWeightPercentage == 0` o el periodo no tiene esquema. Hoy la cuadrícula devuelve `finalGrade: 0` en ese caso y el frontend lo tiene que interpretar; en este endpoint un 0 nunca debe significar "sin calificar". `isPassing` es `false` cuando `score` es `null`.
6. **`annualScore`**: promedio de los `score` **no nulos**, ponderado por `weightPercentage` de cada periodo (`Σ score·peso / Σ peso`, solo con los periodos que ya tienen nota), redondeado a `decimalPlaces` con `MidpointRounding.AwayFromZero`. `null` si el estudiante no tiene nota en ningún periodo. `evaluatedWeightPercentage` es la suma de los pesos de los periodos que entraron en el cálculo. `isPassing = annualScore >= passingScore`.
7. **`periodAverages`**: por periodo, promedio simple de los `score` no nulos de los estudiantes (redondeado a `decimalPlaces`); `null` si nadie tiene nota. Clave = `id` público del periodo.
8. **`annualClassAverage`** y **`stats`**: calculados solo sobre los estudiantes con `annualScore` no nulo. `failingCount` = los que tienen nota anual por debajo de `passingScore`; `passingPercentage` redondeado a entero (0 si nadie tiene nota). `totalStudents` = todos los matriculados activos.
9. Todos los ids son `PublicId`.

## Implementación sugerida

- **Extraer el cálculo de la nota final** de `GetClassGradebookGridQuery` (recorrido de nodos, fracción global de cada hoja, exoneradas, redondeo) a un servicio de dominio/aplicación reutilizable (por ejemplo `IGradebookCalculator`) y que **tanto la cuadrícula como este endpoint lo usen**. Así la sábana anual y la planilla de un periodo nunca discrepan.
- Cargar todo en pocas consultas, sin N+1: esquemas de la clase con sus nodos, y las `GradeEntries` de esos esquemas proyectadas solo a lo necesario (`StudentId`, `NodeId`, `Score`, `IsExcused`), con `AsNoTracking`. No traer feedback, fechas ni `GradedBy`. Agrupar en memoria.
- No hace falta caché en esta primera versión (el frontend ya guarda la respuesta 30 s y la refresca al guardar notas).
- Periodos cerrados: usar el mismo criterio que la cuadrícula hoy (cálculo en vivo). Si ya existe un snapshot consolidado del periodo y prefieren usarlo para los cerrados, **avísenme antes** para ajustar el frontend, porque cambiaría qué nota se muestra.

## Errores

- `Class.NotFound` → 404 si la clase no existe en el workspace.
- Clase sin periodos: responder 200 con `periods: []` y los estudiantes con `periodGrades: []`.

## Pruebas (unitarias del calculador y del handler)

1. Un periodo con todas las notas: `score` igual al de la cuadrícula del mismo periodo.
2. Periodo sin ninguna nota: `score: null`, no 0, y no entra en `annualScore`.
3. Dos periodos de 25 % y 75 % con notas 2.0 y 4.0 → `annualScore` 3.5.
4. Solo el primer periodo calificado → `annualScore` es la nota de ese periodo (no se divide entre el peso total).
5. Celdas exoneradas renormalizan igual que la cuadrícula.
6. Nodos eliminados (actividades en la papelera) no cuentan.
7. Periodo sin esquema: aparece en `periods` con `schemeId: null` y `score: null` para todos.
8. Estudiantes inactivos no aparecen; orden por apellido.
9. `stats`/`annualClassAverage` ignoran a quienes no tienen nota.
10. Otro workspace → 404.

Cuando esté listo, avísenme con la ruta final y cualquier diferencia respecto a este contrato; el frontend pasa a consumir este endpoint y deja de llamar a la cuadrícula por periodo.
