# Prompt para el backend: plantillas de escala por niveles y datos de clase

Contexto: el asistente de «Nueva clase» del frontend cambió. La escala de valoración ahora se elige por **niveles de desempeño** (Bajo, Básico, Alto, Superior u otros nombres) y el **rango de notas lo define cada clase** (1 a 5, 1 a 10, 10 a 100…). El Decreto 1290 de 2009 define los cuatro desempeños, pero **no** un rango numérico: hoy la plantilla nacional sembrada trae 1,0 a 5,0 con aprobatoria 3,0, y eso es un supuesto que no corresponde.

El frontend ya funciona con el backend actual (toma solo los nombres, colores y orden de los niveles de la plantilla y reparte los rangos dentro del rango que escribe el docente). Estos cambios son para dejar el modelo correcto. Se hacen en una rama aparte del backend.

## 1. Plantillas de escala: niveles separados del rango
- Una plantilla de escala debe poder definir **solo los niveles** (nombre, código corto, color, si aprueba, descripción y orden) sin un rango numérico fijo. `MinGrade`, `MaxGrade`, `PassingGrade` y `DecimalPlaces` pasan a ser opcionales en la plantilla.
- La plantilla nacional sembrada (Decreto 1290 de 2009) debe quedar con los cuatro niveles y **sin rango numérico**. No inventes otro rango. Migración que ajuste la plantilla existente sin romper las clases que ya la usan (las clases conservan sus valores copiados).
- Al crear una clase con `GradingTemplateId`, si la plantilla no trae rango, se usan los `MinGrade`, `MaxGrade`, `PassingGrade` y `PerformanceLevels` que envía el cliente (el frontend siempre los envía).
- La respuesta de plantillas sigue incluyendo `usedByClassesCount` y los niveles con `Description`.

## 2. Plantillas con nombre curricular real
Hoy solo existe la nacional. **No agregues plantillas inventadas.** Deja la estructura lista (campo de fuente/norma legal por plantilla, por ejemplo `Source`) y espera a que producto defina qué otras plantillas se ofrecen y de qué norma salen.

## 3. Crear una plantilla sin tener una clase
Confirma que existe un endpoint para crear una plantilla de escala directamente (sin partir de una clase) con nombre, descripción y niveles. Si no existe, agrégalo con los permisos y la validación de nombre duplicado que ya tiene «guardar como plantilla desde una clase».

## 4. Periodos obligatorios
Confirma que `CreateClassCommand` rechaza una clase sin al menos un periodo (hoy lo exige la pantalla). Si no lo exige, agrega la validación con un mensaje claro en español. Los periodos pueden llegar con fechas aproximadas calculadas por el cliente.

## 5. Varias clases del mismo grado y grupo
`CreateClassCommand` (paso 5, «CourseIdentifier uniqueness») rechaza una segunda clase con el mismo grado, grupo y año escolar aunque sea otra asignatura (`Class.DuplicateCourseIdentifier`). En un colegio el grupo 6A tiene muchas asignaturas, así que no deja crear Matemáticas 6A y Ciencias 6A. La unicidad debe incluir la asignatura: grado + grupo + año + asignatura. Ajusta la validación, el índice único si existe y su mensaje, y agrega la prueba.

## Pruebas
Pruebas de: plantilla sin rango, creación de clase con plantilla sin rango, creación de plantilla sin clase y rechazo de clase sin periodos y dos clases del mismo grado y grupo con distinta asignatura. Corre toda la suite y reporta.

## No tocar
Los estados de año escolar, los permisos y las firmas de los endpoints existentes.
