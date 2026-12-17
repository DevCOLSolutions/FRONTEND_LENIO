# Prompt para la IA del backend: molde común para las herramientas de la IA

Copia todo lo que está debajo de la línea y pégalo en la otra IA. Es un refactor **por fases, con una parada al final de cada una**: no sigas a la siguiente fase sin reportar.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. No toques el frontend. Nunca leas ni pegues el `appsettings.json` real ni secretos. Mensajes de commit en español, sin push.

## Objetivo

Cada herramienta de escritura de la IA (`create_class`, `create_grading_template`, `create_calendar_event`, `update_calendar_event`, `delete_calendar_event`) ocupa cientos de líneas (`CreateGradingTemplateTool` ~880, `CreateClassTool` ~700) porque repite la misma maquinaria. Queremos un **molde común** para que las herramientas nuevas definan solo lo propio (esquema, validación, tarjeta, comando) y el resto viva en un solo lugar.

Las herramientas **ya llaman a los handlers del CRUD con `ISender`**: eso está bien y no cambia. Lo que se repite es lo que va antes y después de esa llamada.

## Reglas que no se pueden romper

1. **El contrato `IAssistantTool` y `AiToolRegistry` no cambian de firma.** Se pueden agregar miembros con implementación por defecto, nunca quitar ni cambiar los existentes.
2. **Nada visible cambia:** nombres de herramientas, parámetros, esquemas JSON, mensajes, códigos de error, tarjetas, trazas y textos para el modelo quedan **idénticos**. Es refactor puro.
3. **Ninguna prueba existente se modifica para que pase.** Si una prueba falla al migrar una herramienta, el molde o la migración está mal, no la prueba. Solo puedes **agregar** pruebas.
4. Sin migraciones de base de datos, sin cambios de `appsettings`, sin subir `KnowledgeVersion` (no cambia el conocimiento).
5. Todas las suites en verde y `Lenio.Api` compila en Release al final de cada fase.

## Fase 1. Medir (solo lectura, no escribas código)

Lee las cinco herramientas de escritura y las de solo lectura que tengan la misma maquinaria, y entrega un reporte con:

- La lista **exacta** de pasos que se repiten, con el archivo y las líneas de cada ocurrencia. Candidatos a revisar: resolver espacio, rol y permisos del usuario (`CanManage…`); leer y validar el JSON de argumentos del modelo; normalización de textos y nombres; construir la tarjeta (`AiActionCard`) y los campos de la propuesta; aplicar los `Overrides` de la confirmación; traducir el resultado del `ISender` (éxito, `Error`, `ErrorCode`, `IsRetryable`) a `AiToolExecutionResult`; `BuildTraceLabel`; chequeo de límites del plan.
- Para cada paso: **cuántas líneas** ocupa por herramienta, **cuánto difiere** entre herramientas (idéntico, casi idéntico, distinto) y si es candidato a molde.
- Los pasos que **no** conviene mover al molde porque son de dominio (reglas propias de la herramienta), con la razón.
- Un porcentaje estimado de líneas que saldrían de cada herramienta con el molde.
- Cualquier **bug o inconsistencia** que encuentres al compararlas (por ejemplo una regla de permisos distinta entre dos herramientas). No lo arregles todavía: repórtalo.

**Parada:** entrega este reporte y espera mi respuesta antes de la Fase 2. No hagas commit en esta fase.

## Fase 2. El molde y una sola migración de ejemplo (solo después de mi OK)

1. Crea el molde en `Features/AI/Tools/Common/` (o la carpeta que encaje con la estructura actual): ayudantes o una clase base **solo para los pasos que el reporte marcó como candidatos**. Preferir composición (clases pequeñas e inyectables) a una jerarquía profunda; si usas clase base, que cada hook sea pequeño y con nombre claro.
2. Migra **una sola herramienta**: `delete_calendar_event` (la más simple de escritura). Debe quedar notablemente más corta y con el mismo comportamiento.
3. Agrega pruebas **nuevas** del molde (los ayudantes por separado) sin tocar las existentes.
4. Un commit para el molde y otro para la migración de `delete_calendar_event`.

**Parada:** reporta cuántas líneas ganó `delete_calendar_event`, qué queda por mover del molde, y confirma que las suites pasan sin modificar pruebas existentes.

## Fase 3. Documentar cómo crear una herramienta nueva

Agrega a `AGENTS.md` (o el documento de convenciones que corresponda) una sección corta «Cómo agregar una herramienta de IA»: qué hereda o usa del molde, qué define cada herramienta, dónde se registra y se activa (`Ai:Tools:Enabled`), qué pruebas escribir, y la regla de que toda la redacción para la persona va en primera persona del plural y voz activa. Un commit.

## Fuera de alcance

- Migrar el resto de las herramientas (se hará una por una después, con mi OK).
- Crear herramientas nuevas.
- Cambiar el contrato con el modelo o el formato de las tarjetas.

## Entrega final de cada fase

Reporte breve con: lo hecho, los commits (si hay), las pruebas ejecutadas y las decisiones que tomaste y no estaban en este texto. Si necesitas una decisión de negocio, pregúntame; no inventes.
