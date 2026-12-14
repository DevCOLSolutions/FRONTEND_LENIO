# Prompt backend: cargar festivos nacionales como días sin clase del colegio

Depende de `docs/prompt-backend-calendario-semanal-y-rotativo.md`: usa la entidad `WorkspaceNonSchoolDay`
(workspace, `Date`, `Reason`, opcional `AcademicYearId`). Si aún no existe, impleméntala primero.

## Objetivo

Que el administrador de un colegio pueda **cargar de una vez los festivos nacionales** de su país para un año
escolar, revisarlos y confirmarlos, en vez de escribirlos uno por uno.

## Fuente de los festivos

- El país sale de `Workspace.Country` (código en mayúsculas, p. ej. "CO"). Si está vacío, responder error claro
  (`Workspace.CountryRequired`).
- Usar una librería que calcule los festivos sin internet (p. ej. **Nager.Date**, paquete NuGet). Debe quedar
  detrás de una interfaz `IPublicHolidayProvider` (`GetHolidays(countryCode, from, to)` →
  lista de `{ Date, Name, IsNationwide }`) para poder reemplazarla por un servicio externo sin tocar el resto.
- Si el país no está soportado, devolver `PublicHolidays.CountryNotSupported` con un mensaje que explique que
  el administrador puede cargar los días a mano.
- Pedir el rango por el año escolar (`AcademicYear.StartDate` a `EndDate`), que puede cruzar dos años calendario.
  Incluir solo festivos nacionales (`IsNationwide`), no regionales.

## Endpoints (solo Owner/Admin)

1. `GET /workspaces/{id}/non-school-days/suggestions?academicYearId={id}`
   - Devuelve la lista sugerida: `{ date, name, alreadyLoaded }` ordenada por fecha.
   - `alreadyLoaded = true` si ya existe un `WorkspaceNonSchoolDay` en esa fecha.
   - No guarda nada.
2. `POST /workspaces/{id}/non-school-days/import`
   - Cuerpo: `{ academicYearId, days: [{ date, reason }] }` (el administrador ya quitó lo que no aplica y pudo
     editar los nombres).
   - Crea los que no existan; omite los de fechas ya cargadas.
   - Valida que cada fecha esté dentro del año escolar.
   - Responde `{ created, skipped }` con los conteos.

## Origen del día

Añadir a `WorkspaceNonSchoolDay` un campo `Source` (`Manual = 1`, `NationalHoliday = 2`). Los importados quedan
`NationalHoliday`; los que crea el administrador, `Manual`. Con eso se puede volver a importar sin pisar lo
manual y mostrar en la interfaz de dónde viene cada día. Exponer `source` en la respuesta de listado.

## Pruebas

- Un país soportado devuelve sus festivos dentro del rango del año escolar, incluso si cruza dos años.
- `alreadyLoaded` es verdadero para fechas existentes.
- Importar dos veces el mismo conjunto no duplica (segunda vez: `created = 0`).
- Importar fechas fuera del año escolar devuelve validación.
- País vacío o no soportado devuelve el error esperado.
- Un usuario que no es Owner/Admin recibe 403.
- Los días importados afectan la proyección de calendario y de asistencia igual que los manuales.

Cuando termines, dime las rutas, campos y errores exactos para conectar el frontend.
