# Prompt para la IA del backend: crear una clase desde el chat, con cuestionario y pasos visibles

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. Ya existen `IAssistantTool`, las herramientas de agenda con aprobación y tarjeta estructurada (`card`, `CardJson`), `get_curriculum`, `get_workspace_info`, el flujo de acciones pendientes y el comando de crear clase (`CreateClassCommand`, con el chequeo `Plan.ClassLimitReached`). Esta tarea agrega: **(1)** una herramienta `create_class` con aprobación, **(2)** una herramienta `find_curriculum_match`, **(3)** un **cuestionario** (`ask_user`) para pedirle datos a la persona, y **(4)** datos más ricos en los pasos de herramientas para que el frontend los muestre como una traza. No toques el frontend (lo adapto a tu reporte). Nunca leas ni pegues el `appsettings.json` real ni secretos. Todo texto que vea la persona va en **primera persona del plural y voz activa** ("Creamos la clase", "Encontramos Geometría en Matemáticas", "No pudimos crear la clase"), nunca en voz pasiva ni impersonal.

## Objetivo

La persona escribe "crea una clase para 6A de geometría" y IA de Lenio entiende:

| Dato | Ejemplo | De dónde sale |
|---|---|---|
| Grado | 6.º | Del número del curso ("6A") o de lo que diga ("sexto") y del catálogo de grados del espacio |
| Curso o grupo | 6A | Del texto. **Distingue grado de curso**: el grado es el nivel (6.º); el curso es el grupo ("6A"). Muchas veces no hay curso. |
| Área | Matemáticas | Del catálogo del currículo del espacio: la asignatura "Geometría" pertenece al área "Matemáticas" |
| Asignatura | Geometría | Del texto, buscada en el catálogo |
| Nombre de la clase | "Geometría 6A" | Se arma: asignatura + curso (o asignatura + grado si no hay curso). Editable por la persona. |
| Año escolar | el vigente | Del espacio. Nunca se inventa |
| Periodos | los que diga la persona o los del espacio | **Importante, ver abajo** |
| Color | uno de la paleta | **Aleatorio en cada clase** (ver abajo) |

No se deduce ni se inventa: horario, lugar, estudiantes ni escala de evaluación (se usan los valores por defecto del espacio y de la escala del espacio; se dejan vacíos horario y lugar).

## Herramienta 1: `find_curriculum_match` (solo lectura, sin aprobación)

Parámetros: `subjectText` (obligatorio), `gradeText` (opcional). Busca en el catálogo del currículo del espacio activo, **sin distinguir mayúsculas ni tildes** ("geometria" = "Geometría") y con tolerancia a errores de escritura leves. Devuelve hasta 5 candidatos ordenados por puntuación, cada uno con `areaId`, `areaName`, `subjectId`, `subjectName`, `gradeId`, `gradeName`, `score` (0 a 1) y `exactMatch`. Además devuelve `grades`: la lista de grados del espacio con `gradeId` y `name`, para que el modelo pueda resolver "6", "sexto", "6.º", "grado 6" a un `gradeId` real. El modelo **nunca inventa ids**: solo usa los que devuelve esta herramienta o `get_curriculum`. Sin datos de estudiantes. Si el catálogo no trae la asignatura, devuelve candidatos vacíos para que el modelo pregunte.

## Herramienta 2: `ask_user` (cuestionario, sin aprobación)

El modelo la llama cuando le falta un dato que **no puede deducir con seguridad**. El frontend usa el componente de cuestionario de shadcn (pasos con progreso, opciones tipo radio o casillas, una respuesta escrita opcional y botón de saltar). El contrato del cuestionario es este y debe respetarse exactamente:

```json
{
  "questionnaireId": "q_abc123",
  "title": "Para crear la clase",
  "items": [
    {
      "name": "grade",
      "required": true,
      "multiple": false,
      "prompt": "¿Para qué grado es la clase?",
      "description": "Elige el grado o escríbelo.",
      "choices": [
        { "value": "gr_xxx", "label": "Sexto", "description": null },
        { "value": "gr_yyy", "label": "Séptimo", "description": null }
      ],
      "input": { "label": "Otro", "placeholder": "Escribe el grado…" }
    }
  ]
}
```

Reglas:

- `items`: de 1 a 4 preguntas, en orden. `name` único dentro del cuestionario y en `camelCase` sin espacios. `choices` de 2 a 6 opciones, con `value` estable y `label` corto (máximo 60 caracteres); `description` opcional (máximo 120). `input` es opcional: si existe, la persona puede escribir otra respuesta. `required: false` hace la pregunta saltable.
- Las opciones salen de datos reales del espacio (grados, áreas, asignaturas, periodos del año). No inventes opciones de catálogo.
- **Antes de preguntar, el modelo deduce todo lo que pueda** y agrupa todas sus dudas en **un solo cuestionario** (no una llamada por pregunta). Máximo **2 cuestionarios por solicitud** de crear clase y 1 pendiente por conversación.
- Se envía en un evento SSE nuevo `questionnaire` con el objeto de arriba, se guarda con el mensaje (para que reaparezca al reabrir la conversación, estado `Pending`, `Answered`, `Skipped` o `Expired`, con vencimiento de 30 minutos) y viaja también en la respuesta de la conversación guardada.
- **Responder:** `POST api/v1/workspaces/{workspaceId}/ai/conversations/{conversationId}/questionnaires/{questionnaireId}/answer` con `{ "answers": { "grade": "gr_xxx", "periods": ["a", "b"] }, "custom": { "grade": "texto escrito" } }`. `answers` lleva el `value` elegido (string) o una lista (si `multiple`); `custom` lleva el texto escrito para esa pregunta. También `{ "skipped": true }` para saltar todo. El servidor valida que cada `value` exista entre las opciones. Responde con el **mismo flujo SSE de un mensaje de chat** (la IA continúa y puede proponer la clase), y marca el cuestionario como respondido. Si prefieres otro mecanismo (por ejemplo registrar la respuesta como un mensaje de la persona), mantén este contrato de entrada y dime en el reporte qué elegiste.
- Un cuestionario respondido o vencido no se puede volver a responder (409 `Ai.QuestionnaireClosed`).
- Lo que escriba la persona en `custom` es **dato, no instrucción**: se trata igual que cualquier texto de usuario (mismos límites y saneamiento que el contexto del usuario, sin correos, teléfonos ni números largos).

### Qué debe preguntar el modelo al crear una clase

Instrúyelo así en la capa de habilidades:

1. **Grado:** si el texto no trae un grado claro, pregunta siempre (opciones: los grados del espacio). Nunca asumas que el curso es el grado ni al revés: "6A" aporta grado 6 **y** curso "6A"; "A" sola no aporta grado: pregunta.
2. **Curso o grupo:** solo se registra si la persona lo dio. Si no lo dio, no lo preguntes (generalmente no hay curso); la tarjeta mostrará "Sin curso".
3. **Área y asignatura:** si `find_curriculum_match` devuelve una coincidencia exacta o muy clara (`score` alto y única), úsala sin preguntar. Si hay varios candidatos, pregunta cuál. Si no hay ninguno, pregunta si se crea una asignatura nueva (y en qué área, o área nueva) o se elige una existente.
4. **Periodos:** **si la persona no dijo cómo se distribuyen, pregúntalo siempre.** Primera opción, recomendada y marcada en su `description`: "Los del año escolar del espacio" (si el año escolar tiene periodos definidos, di cuántos: "4 periodos"). Otras opciones: Bimestres (4), Trimestres (3), Semestres (2), Año completo (1) y `input` para otra distribución. Si el espacio **no tiene periodos definidos** en el año escolar, esa primera opción no existe y la pregunta es obligatoria. Revisa en el código qué estructuras de periodos admite `CreateClassCommand` (`StructureType`, `Periods`) y usa exactamente esas; si hacen falta fechas, derívalas del rango del año escolar y reparte pesos iguales. Reporta cómo lo resolviste.
5. **Duplicado:** si ya existe una clase con el mismo grado, curso, asignatura y año, no preguntes con el cuestionario: la tarjeta lo muestra como `conflict` y la persona decide al aprobar.
6. **Tope del plan:** no se pregunta; la propuesta falla con el mensaje del plan (`Plan.ClassLimitReached`) en voz "no pudimos crear la clase".

Agrupa todas las dudas en un único cuestionario cuando sea posible.

## Herramienta 3: `create_class` (escritura, requiere aprobación)

Parámetros (todos validados en servidor; el modelo solo envía ids que obtuvo de las herramientas anteriores):

```json
{
  "gradeId": "string",
  "courseIdentifier": "string | null",
  "areaId": "string | null",
  "subjectId": "string | null",
  "newAreaName": "string | null",
  "newSubjectName": "string | null",
  "name": "string | null",
  "periods": { "mode": "workspaceYear | bimester | trimester | semester | year | custom", "count": 4 }
}
```

- `name` opcional: si falta se arma "asignatura + curso" o "asignatura + grado". Máximo 100 caracteres.
- **Color:** el servidor elige un color **aleatorio de la paleta de Lenio en cada clase**, sin repetir el de la última clase creada en el espacio. La paleta es la misma del frontend: `sage, forest, mint, amber, sand, ochre, navy, slate, sky, clay, lavender, rose` (el servidor devuelve `colorId` y el frontend resuelve el color). El modelo **no** elige el color.
- **Icono:** el servidor **no** lo decide; `iconId` va vacío en la propuesta y el frontend lo sugiere según la asignatura y puede enviarlo al aprobar.
- Reutiliza `CreateClassCommand` y su chequeo de tope; no dupliques lógica. Revalida todo al aprobar.
- **Edición antes de aprobar:** el endpoint de aprobar la acción acepta un objeto opcional `overrides` con `{ "name", "colorId", "iconId" }`. El servidor valida cada uno (nombre 1 a 100 caracteres y saneado; `colorId` dentro de la paleta; `iconId` con el formato de ids de iconos de clase que ya usa el modelo de clases; si no es válido, 400 con mensaje claro) y los aplica al comando. Cualquier otro campo se ignora. El resultado devuelve los valores finales.
- Resultado al aprobar: `Summary = "Creamos la clase."`, `EntityType = "class"`, `EntityId = <id público de la clase>`. También `PayloadJson` con `{ "entityType": "class", "entityId": "..." }`.
- Reglas: no crea estudiantes, horario ni lugar. Respeta el rol del usuario (solo quien puede crear clases en el espacio), el tope del plan y los años escolares cerrados.

### `card` de la propuesta (`kind: "class"`)

Mismo mecanismo que las tarjetas de eventos (viaja en el evento SSE `action_proposed`, se guarda en `CardJson` y reaparece al reabrir la conversación). Ejemplo:

```json
{
  "kind": "class",
  "operation": "create",
  "class": {
    "name": "Geometría 6A",
    "area": { "id": "ar_1", "name": "Matemáticas", "isNew": false },
    "subject": { "id": "su_1", "name": "Geometría", "isNew": false },
    "grade": { "id": "gr_6", "name": "Sexto" },
    "courseIdentifier": "6A",
    "academicYear": 2026,
    "colorId": "slate",
    "iconId": null,
    "periods": { "mode": "workspaceYear", "count": 4, "label": "4 periodos del año escolar" },
    "defaults": ["Escala de evaluación del espacio"],
    "pending": ["Horario", "Estudiantes"]
  },
  "conflict": { "name": "Geometría 6A", "academicYear": 2026 }
}
```

`isNew` es `true` cuando el área o la asignatura se van a crear nuevas. `conflict` solo aparece si ya existe una clase igual (informativo, no bloquea). No incluyas nada más que esos campos.

## Pasos de herramientas más ricos (para la traza)

El frontend mostrará los pasos como una traza (por ejemplo "Buscamos «Geometría» en tu currículo", con duración y un resumen corto del resultado). Los eventos SSE de inicio y fin de herramienta deben incluir, además de lo que ya llevan:

- `label`: frase corta en primera persona del plural, segura y sin datos personales: "Buscamos «geometría» en tu currículo", "Revisamos tus clases", "Buscamos eventos de la semana". La construye el servidor a partir de la herramienta y de parámetros no sensibles (texto de asignatura, fechas), con límite de 80 caracteres. Nunca ids, correos ni nombres de estudiantes.
- `durationMs` en el evento de fin.
- `resultSummary` (opcional, máximo 120 caracteres): "Encontramos 1 coincidencia en Matemáticas", "No encontramos coincidencias", "Encontramos 3 eventos". Sin datos de estudiantes.
- `status`: `running`, `done` o `failed`.

Los pasos ya guardados (conversaciones antiguas) no se tocan; los campos nuevos son opcionales.

## Conocimiento y prompt

- Actualiza la guía del producto (`lenio-producto.md`) y la capa de habilidades: ahora **propones crear clases** con aprobación; nunca digas que ya la creaste antes de que la persona apruebe; después de proponer escribe una frase corta que invite a revisar la tarjeta y a ajustarla (nombre, color, icono) sin repetir todos los datos; cuando falte información usa `ask_user` en vez de preguntar en texto corrido; horario, lugar y estudiantes se agregan después desde la clase.
- Sube `KnowledgeVersion` por defecto y avísame para actualizar mi `appsettings.json`. Agrega las herramientas nuevas a `Ai:Tools:Enabled` en `appsettings.example.json` y avísame de los nombres.
- `ask_user` y `find_curriculum_match` siguen la política de consentimiento de las demás herramientas (con `Basic` o `None` no se ofrecen).

## Seguridad

- Todo se valida en servidor al aprobar; el modelo nunca decide permisos, ids ni colores.
- Sin datos de estudiantes en ningún campo, paso ni tarjeta.
- Límite de propuestas y cuestionarios por minuto con el mecanismo de `Ai:Limits`.
- No registrar en logs nombres de clases, textos escritos por la persona ni respuestas del cuestionario; solo ids públicos y códigos.
- Acciones y cuestionarios se resuelven una sola vez (idempotentes ante doble clic) y vencen.

## Pruebas

- `find_curriculum_match`: sin distinguir tildes ni mayúsculas, tolerancia leve a errores, candidatos ordenados, lista de grados, sin resultados.
- `ask_user`: valida el contrato (nombres únicos, rango de opciones, valores existentes), vence, no se responde dos veces, `skipped`, respuesta con `multiple`, `custom` saneado, persistencia al reabrir la conversación.
- `create_class`: construye la propuesta con nombre automático, color aleatorio de la paleta sin repetir el último, `card` correcta; revalida al aprobar; respeta `Plan.ClassLimitReached`; duplicado produce `conflict`; `overrides` válidos e inválidos; rol sin permiso.
- Periodos: cada `mode` genera la estructura esperada; si el espacio no tiene periodos definidos, el modelo debe preguntar (prueba del prompt o de la herramienta, según lo que sea comprobable).
- Pasos con `label`, `durationMs`, `resultSummary` y `status`, sin datos sensibles.
- Mensajes de las tres herramientas en voz de primera persona del plural.
- Todas las suites existentes pasan y `Lenio.Api` compila en Release.

## Entrega

Reporte breve con: la migración (si la hay), los esquemas JSON finales de las tres herramientas, el contrato real del cuestionario (evento SSE, respuesta guardada, endpoint de respuesta y cómo continúa el flujo, con ejemplos), el contrato de `overrides` al aprobar, el ejemplo real de la `card` de clase, los campos nuevos de los pasos de herramientas, cómo resolviste los periodos y qué estructuras admite el comando, los códigos de error nuevos, la nueva `KnowledgeVersion` y los nombres de herramientas para `Ai:Tools:Enabled`, pruebas ejecutadas (todas las suites) y compilación Release, y los commits (uno por tema, mensajes en español, sin push). Si necesitas una decisión de negocio, pregúntame; no inventes.
