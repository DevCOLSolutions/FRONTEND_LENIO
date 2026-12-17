# Prompt para la IA del backend: proteger los periodos de una clase que ya tienen datos

Copia todo lo que está debajo de la línea y pégalo en la otra IA. Hazlo por bloques, con una parada al final de cada uno.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. No toques el frontend. Nunca leas ni pegues el `appsettings.json` real ni secretos. Commits en español, sin push. Ninguna prueba existente se modifica para que pase: solo agregas.

## Contexto y problema

La clase edita sus periodos con `PUT /classes/{classId}/grading-setup` (`ConfigureClassGradingSetupCommand`). Hoy el handler sincroniza los periodos así: actualiza los que vienen con id, crea los nuevos y llama `Class.SetAcademicPeriods(...)`, que **vacía la lista y la vuelve a armar**. Un periodo que no viene en la petición desaparece **sin mirar si tiene calificaciones, asistencia, actividades, tareas o un horario**. Eso puede borrar historial por un descuido.

Principio de producto decidido por el dueño: **el servidor nunca borra datos de un periodo como efecto secundario de editarlo.** Borrar lo que un periodo tiene es una acción propia, explícita y confirmada. El historial anual y su trazabilidad deben conservarse.

El frontend por ahora solo cambia nombre, peso y fechas de periodos existentes (sin quitar ni agregar). Lo de abajo prepara que quitar un periodo sea posible y seguro más adelante, y protege la API desde ya.

## Bloque 1. Qué datos tiene cada periodo (consulta)

Crea `GET /classes/{classId}/periods/{periodId}/usage` (o el nombre que encaje con las rutas actuales de `ClassesController`) que devuelva, para un periodo de la clase:

- `gradesCount`: calificaciones registradas.
- `activitiesCount`: actividades de la estructura de evaluación del periodo.
- `attendanceRecordsCount`: registros de asistencia del periodo.
- `assignmentsCount`: tareas ligadas al periodo.
- `scheduleSlotsCount`: bloques de horario del periodo.
- `hasDescriptors`: si tiene descriptores u observaciones guardadas.
- `hasData`: `true` si cualquiera de los anteriores es mayor que cero.
- `isClosed`.

Revisa tú cuáles son las tablas reales que cuelgan de un periodo y no te quedes solo con esta lista: si hay otra dependencia (boletines, consolidados, observaciones), inclúyela y cuéntalo en el reporte. Permisos: el docente de la clase o un administrador. Respuesta con el envoltorio `ApiResponse` de siempre. Pruebas de los conteos y del permiso.

**Parada:** reporta el contrato exacto (ruta y JSON) antes de seguir.

## Bloque 2. Proteger el guardado de periodos

En `ConfigureClassGradingSetupCommand`:

1. Si la petición **omite un periodo existente que tiene datos** (`hasData`), responde error de negocio `ClassPeriod.HasData`, tipo `Conflict` (409), con mensaje en primera persona del plural y voz activa («No podemos quitar “Trimestre 2” porque ya tiene calificaciones, actividades o asistencia.») y los conteos en el cuerpo del error para que el frontend los muestre.
2. Un periodo existente **sin datos** sí se puede omitir (se quita), igual que hoy.
3. Un periodo **cerrado** nunca se quita ni cambia de peso, tenga o no datos: error `ClassPeriod.Closed`, 409. Para tocarlo se reabre primero (ya existe).
4. Se agrega a la petición un campo opcional `confirmDataLossPeriodIds` (lista de ids públicos). Solo un periodo listado ahí puede quitarse aunque tenga datos, y en ese caso se borran **explícitamente** sus datos dependientes en la misma transacción. Sin esa lista, nunca se borra nada. Antes de implementar el borrado en cascada, dime qué se borraría y qué quedaría huérfano (tareas, horarios proyectados en la agenda, estructuras de evaluación, documentos generados) y espera mi OK: esta parte puede quedar solo como contrato con error `501`/no implementada hasta decidirla.
5. Validación de pesos: la suma de los pesos de los periodos debe ser 100 (tolerancia 0,01). Si ya se valida, confirma que el error tenga código propio y estable y que el mensaje diga la suma recibida.
6. Registra los códigos nuevos donde se documentan los códigos del API y en `RESUMEN_SISTEMA_Y_ENDPOINTS.md`.
7. Pruebas nuevas: quitar un periodo con datos falla; quitar uno vacío funciona; quitar uno cerrado falla; renombrar, cambiar fechas o peso de uno con datos sigue funcionando; pesos que no suman 100 fallan.

**Parada:** reporta commits, códigos de error y mensajes exactos, y lo que encontraste sobre el borrado en cascada.

## Bloque 3. Efectos al cambiar fechas

Cuando se cambian las fechas de un periodo que ya tiene actividades o asistencias, devuelve en la respuesta del guardado (o en el cuerpo de un aviso, sin bloquear) cuántas actividades, tareas o registros de asistencia quedan **fuera del rango nuevo**, para que el frontend avise a la persona. No borres ni muevas nada: solo informa. Si no es viable sin cambiar el contrato, propón la forma mínima y espera mi OK.

También verifica que, al cambiar fechas, las clases ya proyectadas a la agenda del periodo se recalculan; si no ocurre, repórtalo.

## Fuera de alcance

- Agregar periodos nuevos desde el frontend (se hará después).
- Cambiar el esquema de la base de datos sin avisar: si una migración es necesaria, dímelo antes.

## Entrega

Reporte por bloque: commits, archivos, contrato (rutas y JSON), códigos de error con sus mensajes exactos, pruebas y decisiones que tomaste y no estaban aquí. Si necesitas una decisión de negocio, pregúntame; no inventes.
