# Prompt backend: rango del año escolar en el grading-setup de la clase

Las fechas de los periodos de una clase (`PUT /classes/{classId}/grading-setup`) se validan contra el año
escolar de la clase y, si se salen, responden 400 `Class.PeriodDatesOutsideAcademicYear`
("…está fuera del rango del año escolar (2026-12-02 a 2026-12-29)"). El frontend ahora tiene una pestaña
"Periodos" para editar esas fechas y quiere avisar **antes** de guardar y limitar los selectores de fecha.

Necesito que `GET /classes/{classId}/grading-setup` (`ClassGradingSetupResponse`) incluya el rango del
año escolar de la clase:

- `academicYearStartDate`: `"YYYY-MM-DD"` o null
- `academicYearEndDate`: `"YYYY-MM-DD"` o null

Sin otros cambios de comportamiento. El frontend ya lee estos dos campos de forma opcional: apenas
existan, los usa como mínimo y máximo de las fechas y para el aviso de validación.

Opcional (mismo cambio): que `GET /classes/{classId}` devuelva también `academicYearPublicId`.
