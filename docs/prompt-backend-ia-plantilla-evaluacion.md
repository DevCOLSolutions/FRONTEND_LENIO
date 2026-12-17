# Prompt para la IA del backend: herramienta `create_grading_template` (la IA crea el sistema de evaluación con aprobación)

Copia todo lo que está debajo de la línea y pégalo en la otra IA. **Envíalo después de que termine el prompt anterior de "crear clase exige sistema de evaluación"**: se apoya en lo que ese prompt deja hecho (plantilla MEN sembrada, `Ai.WorkspaceHasNoGradingTemplate`, `evaluation` en la tarjeta de clase).

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. Ya existen las herramientas de IA con aprobación (eventos y `create_class`), `ask_user`, la tarjeta estructurada (`card`, `CardJson`), `overrides` al confirmar, y los comandos de plantillas de valoración (`CreateGradingTemplateCommand` y relacionados). Esta tarea agrega la herramienta **`create_grading_template`** y ajusta el comportamiento de `create_class` cuando no hay plantilla. No toques el frontend. Nunca leas ni pegues el `appsettings.json` real ni secretos. Todo texto que vea la persona va en **primera persona del plural y voz activa** ("Creamos tu sistema de evaluación", "No pudimos crearlo").

## Objetivo

Cuando el espacio no tiene ninguna plantilla de valoración y la persona quiere crear una clase, la IA debe **ayudarla a crear el sistema de evaluación ahí mismo**, con aprobación, y después seguir con la clase. Hoy `create_class` solo responde `Ai.WorkspaceHasNoGradingTemplate` con un enlace.

## Comportamiento esperado

1. La persona pide crear una clase y no hay plantillas. `create_class` responde el error `Ai.WorkspaceHasNoGradingTemplate` **con datos para que el modelo actúe**: `suggestedTool: "create_grading_template"`, `curriculumCountry` (por ejemplo `"CO"`) y `hasColombianPreset: true|false`.
2. El modelo escribe una primera frase como: **"Vemos que todavía no tienes un sistema de evaluación definido. Te ayudamos a crearlo."** (instrúyelo para usar esa idea, en ese tono) y:
   - **Si el currículo es colombiano:** llama a `create_grading_template` con `preset: "co_men_5"`, **sin cuestionario**.
   - **Si no lo es, o la persona pidió otra cosa** ("quiero una cualitativa", "de 0 a 100"): usa `ask_user` con lo mínimo (tipo de escala, rango, desde dónde aprueba; máximo 3 preguntas, con opciones reales) y luego llama a la herramienta con parámetros propios.
3. Se emite la propuesta con tarjeta; la persona aprueba, ajusta o descarta.
4. Tras aprobar, el frontend muestra un botón "Crear la clase ahora" que envía `followUp.message` como un mensaje normal de chat (ver abajo). No hace falta que la IA continúe sola tras aprobar.
5. El enlace `[Preferencias académicas](lenio:preferencias-academicas)` se mantiene como salida: inclúyelo al final del mensaje del modelo ("Si prefieres hacerlo tú, lo encuentras en …").
6. Si el modelo no puede (herramienta desactivada con `Ai:Tools:AllowWrite = false`, o la persona no tiene permiso para gestionar plantillas), cae al comportamiento anterior: solo el mensaje con el enlace.

## Herramienta: `create_grading_template` (escritura, requiere aprobación)

Parámetros (todo se valida en servidor; el modelo **nunca** decide umbrales de la escala nacional):

```json
{
  "preset": "co_men_5 | null",
  "name": "string | null",
  "scaleType": "quantitative | qualitative | mixed | percentage | null",
  "min": 1.0,
  "max": 5.0,
  "passing": 3.0,
  "decimalPlaces": 1,
  "performanceLevels": [
    { "name": "Bajo", "shortCode": "BJ", "min": 1.0, "max": 2.9, "isPassing": false }
  ],
  "followUpMessage": "string | null"
}
```

- **`preset = "co_men_5"`**: el servidor completa todo con la **misma definición que usa la siembra de la plantilla del MEN** (nombre "Escala nacional (MEN) 1,0 a 5,0", 1,0 a 5,0, aprobación 3,0, 1 decimal, niveles Bajo 1,0–2,9 no aprueba, Básico 3,0–3,9, Alto 4,0–4,5, Superior 4,6–5,0). **Una sola fuente de verdad**: reutiliza esa definición (una clase o constante compartida) en la siembra y en el preset; no la dupliques. Si se envía `preset` junto con otros campos, estos se ignoran.
- **Parámetros propios** (sin `preset`): obligatorios `name`, `scaleType`, `min`, `max`, `passing`, `decimalPlaces`. `performanceLevels` obligatorio para `qualitative` y `mixed`; opcional para `quantitative` y `percentage` (si falta, el servidor puede proponer 3 a 4 niveles equilibrados sobre el rango; reporta qué hiciste).
- **Validación en servidor** (errores `Ai.ToolValidationFailed` con mensaje claro en primera persona del plural):
  - `min < max`, `passing` dentro de `[min, max]`, `decimalPlaces` entre 0 y 2.
  - Nombre de 1 a 100 caracteres, saneado como cualquier texto de usuario (sin correos, teléfonos ni números largos).
  - Niveles: entre 2 y 8; rangos dentro de la escala, **sin cruces ni huecos** (teniendo en cuenta los decimales), cubren de `min` a `max`; `isPassing` coherente con `passing` (los niveles que empiezan en o sobre `passing` aprueban, los demás no); nombres únicos de hasta 40 caracteres; `shortCode` de hasta 4 caracteres.
  - Máximo de plantillas por espacio (usa el tope que ya exista; si no existe, 20) → error claro.
- **Alcance de esta versión:** **sin categorías ni periodos**. Revisa qué estructura mínima exige `CreateGradingTemplateCommand` (por ejemplo una categoría "General" al 100 % y los periodos vacíos o por defecto) y úsala internamente; no la muestres como si la persona la hubiera elegido. Reporta qué valores quedaron por defecto.
- **`IsDefault`**: la plantilla nueva es la **por defecto** si el espacio no tiene otra; si ya tiene una por defecto, no cambia (la tarjeta lo informa con `willBeDefault`).
- **Permisos**: igual que crear una plantilla por la interfaz (en espacios institucionales, solo quien puede gestionar plantillas). Se revalida al aprobar. Si no tiene permiso, la propuesta falla con el mensaje y el código de permisos que ya uses, sin abrir permisos nuevos.
- **Idempotencia y vencimiento** como las demás acciones. Si ya existe una plantilla con el mismo nombre en el espacio, la tarjeta lo informa como `conflict` (informativo, no bloquea; al aprobar se agrega un sufijo " (2)" o rechaza con error claro, lo que hagas ya con las plantillas manuales; repórtalo).
- **`overrides` al confirmar** (mismo mecanismo que ya existe para clases): `{ "name", "passing" }`. Valida cada uno (nombre 1 a 100 y saneado; `passing` dentro de la escala y **recalcula `isPassing` de los niveles**). Si no es válido, `400 Ai.InvalidOverride` dejando la acción `Pending`. Cualquier otro campo se ignora.
- **Resultado al aprobar**: `Summary = "Creamos tu sistema de evaluación."`, `EntityType = "gradingTemplate"`, `EntityId = <id público de la plantilla>`.

## `card` de la propuesta (`kind: "gradingTemplate"`)

Mismo mecanismo que las demás tarjetas (SSE `action_proposed`, `CardJson`, reaparece al reabrir la conversación). Ejemplo:

```json
{
  "kind": "gradingTemplate",
  "operation": "create",
  "template": {
    "name": "Escala nacional (MEN) 1,0 a 5,0",
    "presetLabel": "Escala nacional de desempeños",
    "scaleType": "quantitative",
    "min": 1.0,
    "max": 5.0,
    "passing": 3.0,
    "decimalPlaces": 1,
    "willBeDefault": true,
    "levels": [
      { "name": "Bajo", "shortCode": "BJ", "min": 1.0, "max": 2.9, "isPassing": false, "colorId": "clay" },
      { "name": "Básico", "shortCode": "BS", "min": 3.0, "max": 3.9, "isPassing": true, "colorId": "amber" },
      { "name": "Alto", "shortCode": "AL", "min": 4.0, "max": 4.5, "isPassing": true, "colorId": "sky" },
      { "name": "Superior", "shortCode": "SP", "min": 4.6, "max": 5.0, "isPassing": true, "colorId": "sage" }
    ]
  },
  "followUp": { "label": "Crear la clase ahora", "message": "Ahora crea la clase de Geometría 10B" },
  "conflict": null
}
```

- `colorId` es un id de la paleta de Lenio (`sage, forest, mint, amber, sand, ochre, navy, slate, sky, clay, lavender, rose`); el servidor los asigna de forma coherente (los no aprobados en tonos cálidos y los aprobados en tonos de menor a mayor logro). Si el nivel viene de una plantilla manual con otro color, usa el más cercano de la paleta.
- `presetLabel` solo aparece con preset. **No uses la palabra "decreto" ni afirmes cumplimiento normativo** en ningún texto que vea la persona (la redacción legal se revisa al final con abogados).
- `followUp` es opcional. `message` sale de `followUpMessage` (máximo 120 caracteres, saneado como texto de usuario, sin datos sensibles) y `label` es fijo "Crear la clase ahora". Solo se incluye si el modelo lo envía porque había una clase pendiente.
- Nada más en `card` que esos campos.

## Cambios en `create_class`

- Cuando no hay plantillas: el error `Ai.WorkspaceHasNoGradingTemplate` sigue, pero ahora el resultado de la herramienta incluye `suggestedTool`, `curriculumCountry` y `hasColombianPreset` (ver arriba) para que el modelo ofrezca crear el sistema. El mensaje de error conserva el enlace `lenio:preferencias-academicas`.
- Tras aprobar `create_grading_template` y volver a pedir la clase, `create_class` debe encontrar la plantilla nueva y usarla (por ser única o por defecto).

## Prompt y conocimiento

- Actualiza la guía del producto (`lenio-producto.md`) y la capa de habilidades: la IA puede **proponer crear el sistema de evaluación** con aprobación; qué es una plantilla de valoración (sin categorías ni periodos en esta versión); que para currículo colombiano se propone la escala nacional de desempeños directamente; que no afirma cumplimiento normativo; que primero explica en una frase corta ("Vemos que todavía no tienes un sistema de evaluación definido. Te ayudamos a crearlo.") y luego propone, sin repetir todos los datos de la tarjeta.
- Sube `KnowledgeVersion` y avísame para actualizar mi `appsettings.json`. Avísame también del nombre de la herramienta para `Ai:Tools:Enabled`.
- Sigue la misma política de consentimiento de las demás herramientas (con `Basic` o `None` no se ofrece).

## Seguridad

- Todo se valida en servidor al aprobar; el modelo no decide permisos, umbrales del preset ni ids.
- No registrar en logs nombres de plantillas ni textos escritos por la persona; solo ids públicos y códigos.
- Límite de propuestas por minuto con el mecanismo de `Ai:Limits` existente.

## Pruebas

- Preset: produce exactamente la definición compartida con la siembra (prueba que ambas usan la misma fuente); ignora otros campos.
- Parámetros propios: cada regla de validación (rango, aprobación, decimales, niveles sin cruces ni huecos, cobertura completa, `isPassing` coherente, nombres duplicados, tope de plantillas, saneamiento de nombre).
- Niveles opcionales: propuesta automática para `quantitative` y `percentage`; obligatorios para `qualitative` y `mixed`.
- `IsDefault`: primera plantilla es la por defecto; con otra por defecto, no cambia.
- Permisos: usuario sin permiso de gestionar plantillas (espacio institucional) no puede proponer ni aprobar; se revalida al aprobar.
- `overrides` válidos e inválidos; `passing` recalcula `isPassing`.
- `card` con todos los campos, persistencia y reaparición al reabrir; `followUp` presente y ausente; sin la palabra "decreto".
- Flujo: sin plantillas, `create_class` devuelve los datos de sugerencia; tras aprobar la plantilla, `create_class` la usa.
- Con `Ai:Tools:AllowWrite = false` la herramienta no se ofrece y se mantiene el mensaje con enlace.
- Mensajes en primera persona del plural.
- Todas las suites existentes pasan y `Lenio.Api` compila en Release.

## Entrega

Reporte breve con: el esquema JSON final de la herramienta, el contrato real de `card` (`gradingTemplate`) con un ejemplo de preset y otro con parámetros propios, el contrato de `overrides`, dónde vive la definición compartida de la escala del MEN, qué estructura mínima exige el comando y qué valores quedaron por defecto (categoría, periodos), cómo se decide `IsDefault`, cómo se resuelve el nombre duplicado, los códigos de error nuevos, la nueva `KnowledgeVersion` y el nombre de la herramienta para `Ai:Tools:Enabled`, pruebas ejecutadas (todas las suites) y compilación Release, y los commits (uno por tema, mensajes en español, sin push). Si necesitas una decisión de negocio, pregúntame; no inventes.
