# Backend: configuración de la clase (espacio personal de un docente)

La pantalla **Configuración de la clase** del frontend ahora es una sola página con cinco bloques. Este documento lista lo que cada bloque usa y lo que falta o hay que confirmar en el backend. Aplica a un docente que registra sus propias clases (espacio personal); no incluye permisos de equipo, acudientes ni notificaciones institucionales, que se quitaron del producto por ahora.

## Resumen de la pantalla

| Bloque | Endpoints que usa | Estado |
| --- | --- | --- |
| General | `GET /classes/{classId}`, `PUT /classes/{classId}` | Existen. Confirmar puntos de la sección 2. |
| Periodos | `GET/PUT /classes/{classId}/grading-setup` (fechas de periodos, `academicYearStartDate/EndDate`) | Existen y verificados. |
| Valoración | `GET/PUT /classes/{classId}/grading-setup` (escala, decimales, redondeo, niveles), `GET/PUT /classes/{classId}/periods/{periodId}/descriptors` | Existen. |
| Asistencia | `GET/PUT /classes/{classId}/periods/{periodId}/schedule-slots`, `cycle-config`, `cycle-exceptions`, `cycle-calendar` | Existen. |
| Acciones irreversibles | `DELETE /classes/{classId}` (con y sin `permanent`) | Existe; falta lo de las secciones 1 y 3. |

## 1. Archivar y eliminar: aclarar el contrato

Hoy `DELETE /api/v1/classes/{classId}` hace dos cosas según `?permanent`:

- sin `permanent` (por defecto `false`): **archiva** la clase (`IsArchived = true`, mueve su carpeta al contenedor de archivadas);
- con `permanent=true`: la elimina.

El frontend ya fue corregido para respetarlo: "Archivar clase" llama `DELETE /classes/{id}` y "Eliminar clase" llama `DELETE /classes/{id}?permanent=true`. (Antes el botón "Eliminar" llamaba sin `permanent`, es decir, solo archivaba.)

Se pide:

1. **Eliminación permanente (`permanent=true`)**: confirmar y cubrir con pruebas que borra todo lo ligado a la clase sin dejar filas huérfanas ni fallar por llaves foráneas: inscripciones, tareas y entregas, anuncios, periodos académicos, categorías y esquemas de evaluación (nodos y notas), consolidados de periodo, asistencia (sesiones, registros, horario, ciclo, excepciones) y la carpeta del repositorio de la clase. Devuelve `204`.
2. **Archivado**: se pide el contrato inverso (sección 3) para poder restaurar.
3. Permisos: solo el docente titular o Owner/Admin del espacio (ya está así; mantenerlo y devolver `403 Class.Forbidden` en caso contrario).

## 2. Editar datos de la clase: confirmar `PUT /classes/{classId}`

El frontend envía solo `{ name, subject, grade, description }` (sin `academicYear`, color, icono, ni ids de catálogo). Confirmar y cubrir con pruebas que:

- Los campos no enviados **se conservan** (color, paleta, icono, `subjectId`, `gradeLevelId`, `areaId`, `structureType`, `roundingMethod`, año escolar). Hoy `Class.Update` ya ignora los `null`; mantenerlo.
- `description: null` **limpia** la descripción.
- Si cambia `name`, se renombra la carpeta de la clase en el repositorio (ya existe esa lógica; confirmar).
- Respuesta `200` con `ClassResponse` actualizado, incluyendo `isArchived`.

### 2.1 Ids de catálogo que no se aplican en silencio (error encontrado)

Al cambiar el grado de una clase desde Configuración, el nombre guardado (`Grade`) cambia, pero el `gradeLevelPublicId` que devuelve `GET /classes/{id}` puede seguir siendo el anterior. Causa probable: en `UpdateClassCommand`, si el `GradeLevelId`, `SubjectId` o `AreaId` recibido no se encuentra con la consulta actual (por ejemplo, el id que manda el frontend viene del endpoint `/curriculum` y corresponde a un `AcademicGrade`, no a un `GradeLevel`, igual que ya contempla `CreateClassCommand`), el valor queda en `null`, el `Update` lo ignora y no se avisa. Se pide:

1. Resolver `GradeLevelId`, `SubjectId` y `AreaId` en el `PUT` con la misma lógica que `CreateClassCommand` (incluida la alternativa por `AcademicGrade`).
2. Si se envía un id y **no se encuentra**, responder `400` (por ejemplo `Class.GradeLevelNotFound`) en lugar de ignorarlo.
3. Prueba: cambiar el grado y la asignatura por `PUT` y verificar que `GET /classes/{id}` devuelve los nuevos `gradeLevelPublicId`, `subjectPublicId` y `curriculumAreaPublicId`.

## 3. Restaurar una clase archivada (falta)

No existe forma de desarchivar (`Class.Unarchive()` está en el dominio, sin endpoint). Agregar:

`POST /api/v1/classes/{classId}/unarchive`

- Solo el docente titular o Owner/Admin.
- Pone `IsArchived = false` y devuelve la carpeta de la clase a su ubicación normal (inverso de lo que hace el archivado).
- Respuesta `200` con `ClassResponse`; `404 Class.NotFound` si no existe; `409`/`400` si no está archivada.

Y para encontrarlas: `GET /api/v1/classes` ya acepta `includeArchived`. Agregar un filtro `archivedOnly=true` que devuelva solo las archivadas, para una vista "Clases archivadas".

## 4. Clase archivada = solo lectura

La interfaz describía "Archivada (Solo lectura)". Pedido: mientras `IsArchived == true`, rechazar con `409` y código `Class.Archived` las escrituras sobre la clase: registrar notas, crear o editar actividades y esquemas, tomar asistencia, cambiar horario y ciclo, cambiar `grading-setup`, descriptores, cerrar o reabrir periodos. Las lecturas siguen funcionando. `PUT /classes/{id}` también se rechaza salvo para desarchivar.

## 5. Datos que debe devolver `GET /classes/{classId}`

Confirmar que la respuesta incluye, para mostrar la sección General sin llamadas extra: `name`, `subject`, `grade`, `description`, `academicYear`, `isArchived`, `createdAtUtc`, y `academicYearPublicId` (ya se agregó).

## 6. Pruebas y reporte

- Pruebas de aplicación para: eliminación permanente completa, archivar, restaurar, `PUT` parcial conservando campos, y rechazo `Class.Archived` en al menos notas, asistencia y `grading-setup`.
- Migración solo si hace falta (no se espera).

Al terminar, reportar: endpoints nuevos o modificados con su contrato JSON, archivos tocados, si hubo migración y el resultado de la suite.
