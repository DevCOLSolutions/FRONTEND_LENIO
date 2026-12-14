# Prompt backend: vista semanal de asistencia

## Contexto

La pestaña **Asistencia** de una clase va a mostrar una **cuadrícula semanal** (columnas = días de la semana, filas = solo las franjas horarias en las que la clase tiene clase). Hoy el frontend usa `GET /classes/{classId}/periods/{periodId}/cycle-calendar`, que devuelve **todo el periodo** con los registros de cada estudiante: es pesado y no sirve para navegar semana a semana.

Necesitamos un endpoint que devuelva **una sola semana**, ya proyectada, usando el mismo `IClassScheduleProjector` que ya comparten Agenda y el calendario de asistencia (no duplicar lógica de proyección).

## Endpoint nuevo

`GET /api/v1/classes/{classId}/attendance-week?date=YYYY-MM-DD`

- `date`: cualquier fecha de la semana que se quiere ver (el frontend manda la fecha local del usuario; el servidor **no** decide qué es "hoy"). Obligatorio.
- La semana va de **lunes a domingo** que contiene `date`.
- Header `X-Workspace-Id` como el resto. Mismos permisos que `GET /classes/{classId}/attendance`.

### Respuesta (camelCase, enums como string)

```json
{
  "weekStart": "2026-12-07",
  "weekEnd": "2026-12-13",
  "previousWeekStart": "2026-11-30",
  "nextWeekStart": "2026-12-14",
  "periods": [
    {
      "id": "abc123",
      "name": "Semestre 1",
      "startDate": "2026-12-02",
      "endDate": "2026-12-15",
      "scheduleMode": "Weekly",
      "cycleLength": 5
    }
  ],
  "days": [
    {
      "date": "2026-12-08",
      "dayOfWeek": 2,
      "periodId": "abc123",
      "cycleDayNumber": null,
      "isNonSchoolDay": true,
      "nonSchoolReason": "La Inmaculada Concepción",
      "isException": false,
      "exceptionAction": null,
      "exceptionReason": null,
      "slots": [
        {
          "scheduleSlotId": "slot1",
          "startTime": "20:30:00",
          "endTime": "21:30:00",
          "room": "Aula 3",
          "attendance": {
            "sessionId": "ses1",
            "totalStudents": 30,
            "statusCounts": { "present": 27, "absent": 3 }
          }
        }
      ]
    }
  ]
}
```

Reglas:

1. **`days` siempre trae los 7 días** (lunes a domingo), aunque no haya clase. Así el frontend dibuja festivos y días sin clase.
2. **`slots` solo trae franjas con clase ese día.** Si el día es sin clase (festivo del colegio o excepción de la clase que cancela), `slots` va vacío y se llena `isNonSchoolDay` + `nonSchoolReason` o `isException` + `exceptionReason`. Un día fuera de todos los periodos: `periodId = null`, `slots = []`.
3. **Una semana puede cruzar dos periodos** (lunes en Semestre 1, jueves en Semestre 2). Proyecta cada periodo que se cruza con la semana y junta los días; cada día usa las franjas, el modo y el ciclo de **su** periodo. `periods` lista los periodos que tocan la semana.
4. **`slots[].attendance`** es un **resumen**, sin lista de estudiantes (`null` si no se ha tomado asistencia en esa franja). La sesión se asocia a la franja por `ScheduleSlotPublicId` (ya existe en `ClassAttendanceSessionResponse`). Los registros por estudiante se siguen pidiendo con el endpoint actual cuando se abre el diálogo de tomar asistencia.
5. **`previousWeekStart` / `nextWeekStart`**: lunes de la semana anterior/siguiente, o `null` si esa semana queda **fuera del rango de la clase** (antes del inicio del primer periodo o después del fin del último). Así el frontend deshabilita las flechas.
6. Si la clase no tiene periodos con fechas, o el periodo no tiene horario configurado, responde 200 con `periods` vacío o `slots` vacíos (no 404), y el frontend muestra el estado vacío.
7. Respeta lo ya existente: modo `Weekly`/`Rotating`, `cycleDayNumber` (solo en `Rotating`, `null` en `Weekly`), excepciones `SkipAndShift` / `SetDay` / `Ignore`, `WorkspaceNonSchoolDay` del colegio.

### Errores

- `date` ausente o inválida → 400 `Validation`.
- Clase inexistente → 404 `Class.NotFound`.

## Caché (Redis)

Recomendación: **no cachear en la primera versión.** La consulta es de una semana, indexada por clase y fecha, y la proyección es cálculo en memoria; el costo está en invalidar bien. Una franja nueva, un cambio de modo, una excepción, un día sin clase del colegio (afecta a todas las clases) o una asistencia tomada cambian el resultado.

Si se quiere cachear de todos modos, hacerlo así y no de otra forma:

- Clave `class-week:{workspaceId}:{classId}:{weekStart}`, TTL corto (5 min), con `IDistributedCache` como ya hace `WorkspaceCacheService`.
- Cachear **solo la proyección de horario** (días, franjas, festivos), **no** el resumen de asistencia, que cambia cada vez que se toma lista.
- Invalidar al cambiar: franjas del periodo, `cycle-config`, excepciones de la clase, y cualquier `WorkspaceNonSchoolDay` del colegio (usar un número de versión por workspace dentro de la clave en vez de borrar claves una por una).

## Tests

- Semana en modo `Weekly`: franja del lunes cae solo en lunes.
- Semana en modo `Rotating` con un festivo a mitad de semana: el ciclo se corre y `cycleDayNumber` es correcto.
- Semana con festivo del colegio: `isNonSchoolDay = true`, `slots` vacío.
- Excepción de la clase `Ignore` sobre un festivo: el día vuelve a tener franjas.
- Semana que cruza dos periodos con horarios distintos.
- `previousWeekStart` / `nextWeekStart` en `null` en los bordes.
- Franja con asistencia tomada trae `attendance` con conteos; sin asistencia trae `null`.
- Fecha inválida → 400; clase de otro workspace → 404.

## Entrega

Al terminar, reporta el contrato final (rutas, campos y errores) como la vez anterior, y recuerda reiniciar `Lenio.Api` si hay migraciones.
