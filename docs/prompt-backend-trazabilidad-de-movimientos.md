# Backend: trazabilidad de retiros, reingresos y traslados

## Dónde trabajar
Sobre la rama `feat/trasladar-estudiantes-entre-clases`, antes de su PR.
No hay usuarios ni datos reales: no hace falta compatibilidad hacia atrás.

## Problema
El panel del estudiante debe decir qué pasó, cuándo, quién lo hizo y por qué. Hoy:
- El traslado no admite motivo.
- Al reincorporar se borran `LeftReason` y `LeftAtUtc`, así que se pierde el retiro anterior.
- La lista de la clase no devuelve quién retiró.

## Qué hacer
1. `POST /classes/{classId}/students/transfer` y `POST /classes/{classId}/students/reactivate` aceptan
   `reason` opcional (máximo 500), igual que `withdraw`.
2. Guardar **cada movimiento** y no solo el último: tipo (`Withdrawn`, `Reactivated`, `Transferred`), fecha y
   hora, usuario y motivo. Incluye reincorporar agregando de nuevo al estudiante. No se borran ni se editan.
3. `GET /classes/{classId}/students/{studentId}/movements`, del más reciente al más antiguo:
   `{ movementId, type, occurredAtUtc, performedByName, reason?, sourceClassName?, targetClassName? }`.
   - En un traslado, el movimiento se ve tanto desde la clase de origen como desde la de destino.
4. `GET /students/{studentId}/transfers` devuelve además `reason`.

## Pruebas
- Retirar, reincorporar y retirar otra vez deja tres movimientos con su motivo.
- Quien no pertenece al espacio no puede leer los movimientos. Ruta nueva en `RouteIsolationCatalog`.
