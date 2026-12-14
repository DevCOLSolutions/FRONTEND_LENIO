# Prompt backend: cargar los festivos automáticamente

## Contexto

Hoy los festivos nacionales solo se guardan cuando alguien pulsa "Importar festivos" (`GET /workspaces/{id}/non-school-days/suggestions` propone y `POST /workspaces/{id}/non-school-days/import` guarda). Resultado: un colegio recién creado tiene 0 días sin clase y la vista semanal de asistencia no muestra ningún festivo hasta que el docente va a importarlos a mano.

Queremos que **los festivos nacionales queden guardados solos**, y que el docente solo tenga que quitar los que su colegio no respeta.

## Qué hacer

Reutiliza lo que ya existe (proveedor Nager.Date sin conexión, `source = NationalHoliday`, `WorkspaceNonSchoolDay`). No crees otro proveedor ni otro endpoint de sugerencias.

### 1. Importar al crear un año escolar

Al **crear un año escolar** (y al cambiar sus fechas de inicio o fin), si el workspace tiene país soportado:

- Importa los festivos nacionales cuyo rango cae dentro de las fechas del año, con `source = NationalHoliday`.
- Si el workspace **no tiene país** o el país **no está soportado**, no falles ni bloquees la creación del año: simplemente no importes nada.
- Es idempotente: si la fecha ya existe en el workspace (de cualquier `source`), se salta. Nunca pises ni dupliques un día que el docente ya editó.

### 2. Importar al abrir años que ya existen

Para años escolares creados antes de este cambio, que hoy tienen 0 festivos cargados: haz la importación **una sola vez por año** de forma perezosa, la primera vez que se pide el calendario o la vista semanal de una clase de ese año (`GET /classes/{classId}/attendance-week`, `GET .../cycle-calendar`, `GET /workspaces/{id}/non-school-days`). No lo hagas en cada petición: guarda una marca en el año escolar (por ejemplo `HolidaysImportedAtUtc`, nullable) para saber si ya se intentó. Requiere migración; reporta su nombre.

### 3. Respetar lo que el docente quitó

Si el docente elimina un festivo importado automáticamente, **no debe volver a aparecer** en la siguiente importación:

- Al eliminar un `WorkspaceNonSchoolDay` con `source = NationalHoliday`, registra la fecha como descartada (tabla pequeña `WorkspaceDismissedHoliday` con `WorkspaceId`, `Date`, índice único) en vez de perder la información.
- Toda importación automática salta las fechas descartadas.
- El botón manual "Importar festivos" sigue funcionando como hoy y **sí** vuelve a ofrecer los descartados (en `suggestions`, `alreadyLoaded = false`); si el docente los importa a mano, se borra el descarte de esa fecha.

### 4. Respuesta de la importación automática

No cambies el contrato de los endpoints existentes. Los días importados automáticamente salen en `GET /workspaces/{id}/non-school-days` con `source = "NationalHoliday"`, igual que los importados a mano.

## Tests

- Crear un año con país soportado → quedan guardados solo los festivos dentro del rango.
- Crear un año sin país o con país no soportado → el año se crea y no hay festivos.
- Una fecha que ya existe (manual) no se duplica ni se pisa.
- Cambiar las fechas del año importa los festivos del nuevo rango sin duplicar los anteriores.
- Año existente sin marca de importación: la primera consulta importa y marca; la segunda no vuelve a importar.
- Eliminar un festivo importado y reimportar automáticamente → no reaparece; importarlo manualmente → vuelve y se limpia el descarte.
- Un festivo cargado automáticamente aparece como `isNonSchoolDay = true` en la vista semanal.

## Entrega

Reporta rutas o campos nuevos, la migración aplicada y recuerda reiniciar `Lenio.Api`.
