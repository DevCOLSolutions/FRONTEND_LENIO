# Prompt backend: horario semanal o rotativo por clase y periodo, con días sin clase del colegio

## Problema actual

Hoy el horario de una clase siempre se interpreta como un **ciclo rotativo de 5 días** en cuanto existe un
`ClassPeriodCycleConfig` (la UI siempre lo crea):

- `GetClassPeriodCycleCalendarQueryHandler` y `ClassCalendarProjector` avanzan `currentCycleDay` en cada día
  hábil, empezando en `InitialDayNumber` desde `StartDate`. El Día N de un slot no coincide con el día de la semana.
- Ejemplo real: una clase con un slot en "Día 1" (lunes) y un periodo que inicia el miércoles 2-dic-2026
  aparece los **miércoles** 2 y 9 de diciembre. En un colegio de horario fijo semanal eso es incorrecto.
- Solo cuando NO hay config de ciclo, `ClassCalendarProjector` usa lunes=1..viernes=5.
- Los festivos (`ClassPeriodCycleException`, `SkipAndShift`) viven por clase y periodo: cada docente tendría que
  cargar los mismos festivos en cada clase. Y solo tienen sentido en modo rotativo.
- Los slots (`ClassScheduleSlot`) son de la clase, no del periodo: si el horario cambia, se pierde el historial.
- Valores escritos a mano: `DayNumber`/`InitialDayNumber` 1..5, `% 5`, sábado y domingo excluidos.
- Ya existe `CalendarType` (A/B) para plantillas de calendario académico. Es otro concepto; usa un nombre
  distinto (`ScheduleMode`) para no confundirlos.

## Diseño

Un docente puede trabajar en varios colegios (workspaces) y dentro de un mismo colegio puede haber clases con
horarios de tipos distintos (p. ej. primaria semanal, bachillerato rotativo), y el tipo puede cambiar de un
periodo a otro. Por eso:

- **El modo y las franjas pertenecen a la clase en cada periodo.** Lo ya tomado en un periodo no cambia si
  después se cambia el modo.
- **El colegio solo da valores por defecto** (modo y largo del ciclo) que se copian al configurar un periodo.
- **Los días sin clase son del colegio**, se cargan una vez y aplican a todas sus clases.

Dos modos:

1. **Semanal** (`Weekly`): lunes a viernes (opcionalmente sábado/domingo), igual cada semana.
   `DayNumber` = día ISO (1 = lunes ... 7 = domingo). Sin día inicial ni rotación. Un día sin clase cancela esa
   fecha; los demás lunes no se afectan.
2. **Rotativo** (`Rotating`): Día 1 ... Día N (`CycleLength`, por defecto 5). Los días hábiles consumen un día
   del ciclo; un día sin clase NO consume día, así que el ciclo se corre. `SetDay` fuerza el día del ciclo.

## Cambios solicitados

### Valores por defecto del colegio

- Workspace: `DefaultScheduleMode` (`Weekly = 1`, `Rotating = 2`, default `Weekly`) y `DefaultCycleLength`
  (2..10, default 5).
- `GET/PUT /workspaces/{id}/schedule-settings` → `{ defaultScheduleMode, defaultCycleLength }`. Solo Owner/Admin.
  Cambiarlo no afecta configuraciones de periodo ya creadas.

### Configuración por clase y periodo

- `ClassPeriodCycleConfig` añade `ScheduleMode` y `CycleLength` (se copian del colegio al crear la config y se
  pueden editar). `InitialDayNumber` y `StartDate` solo aplican en `Rotating`; en `Weekly` el periodo usa su
  fecha de inicio.
- `PUT .../periods/{periodId}/cycle-config` recibe `{ scheduleMode, cycleLength?, startDate?, initialDayNumber? }`.
  En `Rotating`, `startDate` e `initialDayNumber` son obligatorios y `startDate` debe caer dentro del periodo.
- Validaciones por modo: `Weekly` DayNumber 1..7; `Rotating` 1..`CycleLength`. `InitialDayNumber` y
  `NewDayNumber` de excepciones: 1..`CycleLength`. Quitar los límites 1..5 y los `% 5`.
- Si al cambiar `scheduleMode`/`cycleLength` hay franjas del periodo que ya no caben, error claro (o que la
  misma operación reciba las franjas nuevas).
- Si el periodo ya tiene sesiones de asistencia tomadas, no permitir cambiar el modo (409 con mensaje); sí
  permitir editar franjas futuras.

### Franjas horarias por periodo

- `ClassScheduleSlot` añade `ClassAcademicPeriodId`. `GET/PUT` de slots pasan a ser por periodo:
  `/classes/{classId}/periods/{periodId}/schedule-slots`. Mantener temporalmente las rutas antiguas
  (operan sobre el periodo actual o el primero) y avisarme cuando se puedan retirar.
- Migración: por cada clase, copiar sus slots actuales a cada uno de sus periodos; las clases con
  `ClassPeriodCycleConfig` quedan `Rotating/5` (comportamiento actual), el resto `Weekly`. No debe cambiar el
  calendario que se veía antes.
- Opción de "copiar horario de otro periodo" (endpoint o comando) para que el docente no lo repita.

### Días sin clase del colegio

- Nueva entidad `WorkspaceNonSchoolDay` (workspace, `Date`, `Reason`, opcional `AcademicYearId`). Listar por
  rango/año, crear (también por rango de fechas), editar y eliminar. Solo Owner/Admin.
- Aplican a todas las clases del workspace. Una clase puede excluirse con una excepción propia
  (`ClassPeriodCycleException` con una acción nueva `Ignore`/"clase sí se da") o añadir los suyos
  (`SkipAndShift`, p. ej. un paseo del curso). Precedencia: excepción de la clase > día sin clase del colegio >
  calendario normal.
- `SetDay` solo a nivel de clase.

### Proyección (un único servicio compartido)

Extraer la lógica duplicada de `GetClassPeriodCycleCalendarQueryHandler` y `ClassCalendarProjector` a un
servicio `IClassScheduleProjector` que, dados clase + periodo (con su modo y franjas) + días sin clase del
colegio + excepciones, devuelva por fecha el `dayNumber` efectivo y las franjas:

- `Weekly`: `dayNumber = día ISO`; sin clase si hay día sin clase del colegio o `SkipAndShift` de la clase;
  `SetDay` usa ese día. Sábado y domingo solo con franjas 6/7.
- `Rotating`: como hoy pero con `CycleLength`. Fines de semana no consumen ciclo.
- Solo fechas dentro del rango del periodo; sin respaldo "lunes=1..viernes=5" fuera de él.
- Agenda y asistencia usan este servicio.

### Respuestas

- `ClassPeriodCycleCalendarResponse` y `ClassPeriodCycleConfigResponse`: `scheduleMode` y `cycleLength`.
- `ClassPeriodCycleDayResponse`: `isNonSchoolDay` y `nonSchoolReason` (origen colegio, distinto de la excepción
  de la clase). En `Weekly`, `CycleDayNumber` es el día de la semana; el frontend usa `scheduleMode` para
  mostrarlo ("Lunes" vs "Día 3").

### Pruebas

- Weekly: slot en lunes, periodo que inicia miércoles → primera clase el lunes siguiente.
- Weekly: día sin clase del colegio en un lunes cancela solo esa fecha en todas las clases.
- Rotating (N=5): día sin clase corre el ciclo; `SetDay` fuerza y continúa desde ahí.
- Rotating con N=6: da la vuelta en 6 y rechaza DayNumber 7.
- Periodo 1 semanal y periodo 2 rotativo en la misma clase: cada uno proyecta con su modo y sus franjas.
- Cambiar modo en un periodo con asistencias tomadas devuelve 409.
- Migración: clases previas producen el mismo calendario que antes.
- Agenda y calendario de asistencia devuelven las mismas fechas.

Cuando termines, dime los nombres exactos de rutas, campos y errores para conectar el frontend.
