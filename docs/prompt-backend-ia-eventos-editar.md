# Prompt para la IA del backend: editar y cancelar eventos con aprobación, y tarjeta estructurada

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. Ya existen `IAssistantTool`, `CreateCalendarEventTool` (con aprobación), `BuiltInReadOnlyTools`, `EnrichedReadOnlyTools`, el flujo de acciones pendientes (`AiPendingAction`) y los comandos de agenda `UpdateCalendarEventCommand` y `DeleteCalendarEventCommand`. Esta tarea agrega **tres herramientas** y una **tarjeta de propuesta estructurada**. No toques el frontend (lo adapto a tu reporte). Nunca leas ni pegues el `appsettings.json` real ni secretos.

## Objetivo

Que la persona pueda pedir en el chat "mueve la reunión del jueves al viernes a las 3", "cámbiale el lugar al taller" o "cancela el examen de matemáticas", y que IA de Lenio **proponga** el cambio, la persona lo vea claro en una tarjeta y **solo se ejecute al aprobar**.

## Voz de todos los mensajes (regla para las tres herramientas y para `create_calendar_event`)

Todo texto que verá la persona (`Summary` de resultado, mensajes de error, textos de la propuesta y respuestas de las herramientas) habla en **primera persona del plural y en voz activa**, como el equipo de Lenio hablándole a la persona; nunca en voz pasiva ni impersonal ("se creó", "se encontraron", "no se pudo").

| En vez de | Escribe |
|---|---|
| Evento creado en tu agenda. | Creamos el evento en tu agenda. |
| Evento actualizado. | Actualizamos el evento. |
| Evento cancelado. | Cancelamos el evento. |
| Se encontraron 3 eventos. | Encontramos 3 eventos. |
| No se encontraron eventos. | No encontramos eventos con esos datos. |
| No se pudo crear el evento. | No pudimos crear el evento. |
| No hay cambios que proponer. | No encontramos cambios para proponer. |

Aplica también a los mensajes de error ya existentes de `create_calendar_event` (cámbialos). Incluye en la capa de identidad del prompt la misma regla para lo que escribe el modelo en el chat: cuando hable de lo que se hizo o se encontró, usa "creamos", "encontramos", "actualizamos", "cancelamos" y no la voz pasiva. Los títulos o textos que escriba la persona no se tocan.

## Herramientas nuevas (registro en `IAssistantTool`, con `Ai:Tools:Enabled` y `Ai:Tools:AllowWrite` como la existente)

### 1. `find_calendar_events` (solo lectura, sin aprobación)

Busca eventos del usuario en el espacio activo para obtener su id antes de editar o cancelar.

- Parámetros: `text` (opcional, busca en título), `fromLocal` y `toLocal` (`YYYY-MM-DD`, opcionales; por defecto de hoy a 60 días), `type` (opcional, mismo enum que la creación), `limit` (máx. 10).
- Devuelve por evento: `eventId` (public id), `title`, `startLocal`, `endLocal`, `isAllDay`, `type`, `location`, `scope` y `canEdit` (bool, calculado con las mismas reglas de permiso que `UpdateCalendarEventCommand`).
- Solo eventos que el usuario puede ver en ese espacio. No devuelve asistentes ni correos. Sin datos de estudiantes.
- Se le dice al modelo en la descripción: úsala siempre antes de editar o cancelar si no tienes el `eventId` exacto; si hay varios candidatos, pregunta cuál.

### 2. `update_calendar_event` (escritura, requiere aprobación)

- Parámetros: `eventId` (obligatorio), y solo los campos a cambiar: `title`, `startLocal`, `endLocal`, `isAllDay`, `description`, `location`, `type`. Lo que no se envía **no cambia** (carga el evento actual y combina; no borres campos por omisión).
- Mismas validaciones y límites que `CreateCalendarEventTool` (título 200, descripción 2000, lugar 300, duración máxima 7 días, distancia máxima ~2 años, zona horaria del espacio). Reutiliza el código; no lo dupliques.
- Solo si el usuario puede editar ese evento. No permite cambiar el alcance (`scope`), asistentes, categoría ni equipo: si lo piden, la herramienta responde con un error claro para que el modelo diga que eso se hace desde la agenda.
- No permite editar eventos que ya terminaron hace más de 24 horas (error claro).
- `PrepareProposalAsync` calcula el **antes y el después** de cada campo cambiado, revisa conflictos de horario con otros eventos del usuario (no bloquea, solo avisa) y guarda en la acción pendiente el `ExpectedUpdatedAtUtc` del evento.
- `ExecuteAsync` revalida todo, y si el evento cambió desde la propuesta (`UpdatedAtUtc` distinto), **no ejecuta** y responde `Ai.ToolStaleProposal` con el mensaje "El evento cambió mientras decidías. Pídele a IA de Lenio que lo vuelva a proponer." Luego envía `UpdateCalendarEventCommand`.
- Resultado: `EntityType = "calendarEvent"`, `EntityId = eventId`, `Summary` tipo "Evento actualizado."

### 3. `delete_calendar_event` (escritura, requiere aprobación)

- Parámetros: `eventId`, `reason` opcional (solo informativo, no se guarda).
- La propuesta muestra el evento completo que se va a cancelar. Misma regla de permiso y misma revisión de cambio concurrente que arriba. Ejecuta `DeleteCalendarEventCommand`.
- Resultado: `Summary = "Evento cancelado."`, `EntityType = "calendarEvent"`, `EntityId = eventId`. Si el evento tiene invitados, la propuesta lo dice ("Se avisará a N invitados" solo si el comando existente ya los notifica; no inventes notificaciones nuevas).

## Tarjeta estructurada

Hoy la propuesta trae `summary` (texto) y `fields` (lista etiqueta/valor), y el frontend las pinta como una lista simple. Agrega a la propuesta, **sin quitar `summary` ni `fields`** (compatibilidad), un objeto `card`:

```json
{
  "card": {
    "kind": "calendarEvent",
    "operation": "create",
    "event": {
      "eventId": "abc123",
      "title": "Reunión de padres",
      "type": "Meeting",
      "typeLabel": "Reunión",
      "isAllDay": false,
      "startLocal": "2026-12-18T15:00",
      "endLocal": "2026-12-18T16:00",
      "timezone": "America/Bogota",
      "location": "Salón 3",
      "description": "..."
    },
    "changes": [
      { "field": "startLocal", "label": "Hora", "before": "jue 17 dic, 3:00 p. m.", "after": "vie 18 dic, 3:00 p. m." }
    ],
    "conflict": { "title": "Examen de 8.º", "startLocal": "2026-12-18T15:30", "endLocal": "2026-12-18T16:30" }
  }
}
```

- `operation`: `create`, `update` o `delete`.
- `event` es el estado **final** (en `delete`, el evento que se cancela). `eventId` solo existe en `update` y `delete`.
- `changes` solo en `update`: una entrada por campo realmente modificado, con `before` y `after` ya formateados en español para mostrar. Si no cambia ningún campo, la propuesta falla con un error claro ("No hay cambios que proponer.").
- `conflict` es opcional y solo informativo (primer evento que se cruza).
- El `card` se envía en el evento SSE de propuesta y se guarda con la acción pendiente (JSON, con límite de tamaño) para que reaparezca al reabrir la conversación, igual que `fields`. Añádelo también al `AiMessageActionResponse` y a la respuesta de la acción pendiente. Si `card` es nulo (herramientas viejas o futuras), el frontend sigue usando `summary` y `fields`.
- Haz que **`create_calendar_event` también envíe `card`** con `operation = "create"`, para que las tres se vean igual.
- No metas en `card` nada que no sea del evento (sin correos, sin ids internos numéricos).

## Prompt y conocimiento

- Actualiza la guía del producto (`lenio-producto.md`, y su espejo `docs/conocimiento-ia-lenio.md` solo si lo pides en el reporte) y la capa de identidad: ahora puedes **proponer crear, editar y cancelar eventos** de la agenda del espacio activo; siempre con aprobación; nunca digas que ya lo hiciste antes de que la persona apruebe; tras proponer, escribe una frase corta que invite a revisar la tarjeta, sin repetir todos los datos.
- Indica que, para editar o cancelar, primero se busca el evento con `find_calendar_events`, y que si hay duda sobre cuál es, se pregunta.
- Sube `KnowledgeVersion` por defecto y avísame para actualizar mi `appsettings.json`.

## Seguridad

- Todo se valida en el servidor; el modelo nunca decide permisos.
- Un evento solo se puede editar o cancelar si `UpdateCalendarEventCommand` / `DeleteCalendarEventCommand` lo permiten al usuario; la herramienta no abre permisos nuevos.
- No registrar en logs títulos, descripciones ni lugares; solo ids públicos y códigos.
- Límite de propuestas por minuto con el mecanismo de `Ai:Limits` existente.
- Una acción pendiente se ejecuta una sola vez (idempotente ante doble clic) y vence como las actuales.

## Pruebas

- `find_calendar_events`: filtros, límite, no devuelve eventos ajenos ni asistentes, `canEdit` correcto.
- `update_calendar_event`: cambia solo lo enviado y conserva el resto; produce `changes` correctos con antes y después; sin cambios → error; evento ajeno o sin permiso → error; evento terminado hace más de 24 horas → error; cambio de alcance o asistentes → error claro.
- Revisión concurrente: si el evento cambia entre la propuesta y la aprobación, no ejecuta y responde `Ai.ToolStaleProposal`.
- `delete_calendar_event`: propuesta con el evento completo; ejecuta solo al aprobar; segunda aprobación no repite.
- `card` presente en las tres operaciones, persistido y devuelto al reabrir la conversación; nulo no rompe a los clientes.
- Con `Ai:Tools:AllowWrite = false` las dos herramientas de escritura no se ofrecen al modelo; `find_calendar_events` sí.
- Con consentimiento `Basic`, las herramientas siguen el mismo criterio que `create_calendar_event` (revisa y reporta qué hace hoy esa y mantén la coherencia).
- Los mensajes de resultado y error de las cuatro herramientas usan la voz de la tabla anterior (prueba que no queden "Se creó", "Se encontraron" ni "No se pudo").
- Todas las suites existentes pasan y `Lenio.Api` compila en Release.

## Entrega

Reporte breve con: los esquemas JSON finales de las tres herramientas, el contrato exacto del `card` (con un ejemplo real de cada operación) y en qué eventos SSE y respuestas HTTP viaja, los códigos de error nuevos (`Ai.ToolStaleProposal` y los de validación), qué reglas de permiso usa `canEdit`, la nueva `KnowledgeVersion`, pruebas ejecutadas (todas las suites) y compilación Release, y los commits creados (uno por tema, mensajes en español, sin push). Si necesitas una decisión de negocio, pregúntame; no inventes.
