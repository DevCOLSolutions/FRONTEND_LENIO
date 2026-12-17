# Prompt para la IA del backend: Preferencias académicas (plantillas de valoración y de estructura, origen en la clase y retiro de pesos de asistencia)

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. No toques el frontend. Nunca leas ni pegues el `appsettings.json` real ni secretos. Los textos que vea la persona van en **primera persona del plural y voz activa**. El contexto: el frontend va a construir la pantalla "Preferencias académicas" con dos preferencias (sistemas de valoración y estructuras de evaluación) y a mostrar en la clase de qué plantilla viene. Esta tarea deja el backend listo para eso. Haz **cinco bloques, un commit por bloque**, mensajes en español, sin push.

## Bloque 1. Retirar los pesos de la asistencia

Decisión del dueño: los estados de asistencia **no tienen peso**.

- Elimina `Weight` de `ClassAttendanceStatusOption` (dominio), de `AttendanceStatusOptionDto`, de `ConfigureClassAttendanceSetupCommand` (y su validador), de `GetClassAttendanceSetupQuery`, de `GradingTemplateResponses`, de `CreateGradingTemplateFromClassCommand` y de cualquier otro uso (busca `Weight` en todo lo que toque opciones de asistencia, **sin tocar** los pesos de periodos, categorías ni nodos de evaluación, que son otra cosa).
- **Cálculo nuevo del porcentaje** en `GetClassAttendanceSummaryQuery`: `porcentaje = sesiones en que el estado tiene IsPresent ÷ sesiones en que el estado tiene AffectsAttendanceRate`, redondeado a 1 decimal; sin sesiones que cuenten, 100. Quita los valores de respaldo por código (`P` = 1,0 y `T` = 0,8): si un código no está configurado, usa las opciones por defecto de la clase para decidir `IsPresent` y `AffectsAttendanceRate`; si tampoco existe, cuenta `P` y `T` como presentes y los demás como ausentes.
- Migración de EF que elimina la columna (revisa el snapshot y cómo se almacenan las opciones, que pueden estar en una tabla o en JSON; si es JSON, la migración de datos debe quitar la propiedad o simplemente ignorarla al leer). Cuida que el despliegue no rompa clases existentes.
- Mantén la compatibilidad de entrada: si un cliente antiguo todavía envía `weight`, se **ignora** sin error. En las respuestas ya no aparece.
- Verifica los usos en la capa de IA (`EnrichedReadOnlyTools` y otros) y en el conocimiento (`lenio-producto.md`): ningún texto debe mencionar pesos de asistencia.
- Pruebas: porcentaje con estados que cuentan y no cuentan, con presente y ausente, con un estado excusado que no afecta, sin sesiones, con código no configurado; creación y lectura de plantillas y de la configuración de asistencia sin `weight`; entrada con `weight` ignorada.

## Bloque 2. Plantillas de valoración: permisos, decimales y operaciones nuevas

Hoy el CRUD manual (`GradingTemplatesController`) y la herramienta de IA `create_grading_template` no se comportan igual.

- **Permisos iguales en todos los caminos.** Crear, editar, borrar, duplicar y cambiar la predeterminada: en espacios institucionales solo `Owner` o `Admin`; en espacios personales, el dueño. Aplica lo mismo que ya hace la herramienta de IA (`GradingTemplate.Forbidden`), pero en los comandos, para que valga también por la API. Lectura (listar y obtener) sigue abierta a los miembros. Si ya existe un servicio o política de permisos del espacio, reutilízalo; no copies la lógica.
- **Decimales:** unifica a **0 a 2** en crear y editar plantillas (hoy editar acepta 0 a 4).
- **Nombre duplicado en el espacio:** responde `409 GradingTemplate.DuplicateName` con mensaje claro en el campo que corresponda. Comparación sin distinguir mayúsculas ni tildes ni espacios sobrantes. Comprueba que crear y editar se comportan igual. La IA ya agrega el sufijo " (2)" por su cuenta; no lo cambies.
- **Una sola predeterminada por espacio.** Verifica que crear o editar con `IsDefault = true` quite la marca a las demás (en una transacción) y que nunca queden dos. Si ya funciona, agrega la prueba. Agrega `POST grading-templates/{templateId}/default` que marca esa como predeterminada (y desmarca la anterior), idempotente.
- **Duplicar:** `POST grading-templates/{templateId}/duplicate` con cuerpo opcional `{ "name": "..." }`. Si no llega nombre, usa "{nombre} (copia)" y, si choca, "(copia 2)", etc. La copia **no** es predeterminada. Devuelve la plantilla creada. Respeta el tope de 20 plantillas por espacio (`Ai.GradingTemplateLimitReached` es de la IA; para el CRUD usa un código propio `GradingTemplate.LimitReached` y reutiliza la misma constante del tope).
- **Borrar:** al borrar la plantilla de la que vienen clases, las clases **no cambian** (tienen su copia); ver Bloque 3 para el origen. Si se borra la predeterminada y quedan otras, **no se promueve ninguna automáticamente**. La respuesta del borrado debe traer `remainingCount` (cuántas quedan) para que la interfaz pueda avisar. Si el endpoint hoy devuelve 204, cámbialo a 200 con `{ "remainingCount": n, "deletedWasDefault": true|false }` y documenta el cambio en el reporte.
- **La lista** (`GET grading-templates`) debe incluir por cada plantilla: `usedByClassesCount` (cuántas clases la tienen como origen, ver Bloque 3), `levels` resumidos (nombre, rango, `isPassing`, color) para dibujar la barra, `isDefault` y `scaleType`. Revisa `GradingTemplateResponse`; si ya trae los niveles, no dupliques.
- Pruebas: permisos por rol en espacio personal e institucional (y que la IA y el CRUD coinciden), decimales, nombre duplicado, predeterminada única y el endpoint de predeterminada, duplicar (nombre automático, con choque, tope), borrar (`remainingCount`, `deletedWasDefault`, sin promoción), y lista con `usedByClassesCount` y niveles.

## Bloque 3. La clase recuerda de qué plantilla viene

- Agrega a `Class` el campo opcional `GradingTemplateId` (clave foránea a `GradingSystemTemplate`, **`ON DELETE SET NULL`**) con migración. Se llena cuando se **aplica** una plantilla (`ApplyGradingTemplateToClassCommand`) y cuando se **crea la clase con plantilla** (`CreateClassCommand` con `GradingTemplateId`, que incluye la IA). Si la clase se crea con una plantilla por defecto aplicada, también. Al **guardar la clase como plantilla** (`CreateGradingTemplateFromClassCommand`), la clase queda con esa plantilla como origen.
- **Editar la escala o los niveles a mano en la clase NO borra el origen**: sigue siendo "creada desde". Si quieres además indicar que se modificó, agrega `gradingTemplateModified` (booleano) calculado al leer: `true` si la escala o los niveles actuales de la clase ya no coinciden con los de la plantilla de origen; repórtalo y deja la comparación en un solo lugar con prueba.
- La configuración de valoración de la clase (`GET` de `ClassGradingSetup`) devuelve `sourceTemplate: { "id": "...", "name": "...", "isDefault": true|false } | null` y `sourceTemplateModified`. Si la plantilla se borró, `null`.
- Migración de datos para clases existentes: **no inventes el origen**; quedan en `null`.
- Pruebas: aplicar, crear con plantilla, guardar desde clase, borrar la plantilla (queda `null` y la clase intacta), editar la clase y ver `sourceTemplateModified`, y clases antiguas con `null`.

## Bloque 4. Estructuras de evaluación como plantilla: editar, borrar y listar bien

El backend ya soporta esquemas de evaluación con `IsTemplate` y `clone` (`asTemplate`, `targetClassId`, `targetPeriodId`). Faltan operaciones sobre el esquema completo.

- `PUT evaluation-schemes/{schemeId}`: edita nombre y descripción de un esquema **que sea plantilla** (`IsTemplate = true`). Para un esquema que no es plantilla, `409 EvaluationScheme.NotATemplate`. No cambia la escala ni los nodos (esos ya tienen sus endpoints).
- `DELETE evaluation-schemes/{schemeId}`: borra una **plantilla** de estructura con todos sus nodos. No permite borrar esquemas que no son plantilla ni plantillas con calificaciones asociadas (si las hubiera; revísalo y repórtalo). Las copias ya hechas en clases no cambian (verifica que el clon no guarda referencia que se rompa).
- **Permisos:** mismos que las plantillas de valoración (institucional: `Owner` o `Admin`; personal: el dueño) para crear plantillas, editarlas y borrarlas. Aplicar una plantilla a una clase sigue las reglas de esa clase.
- **Nombre único entre las plantillas del espacio** (misma comparación del Bloque 2) en crear plantilla, clonar como plantilla y editar: `409 EvaluationScheme.DuplicateName`.
- **Lista de plantillas** (`GET evaluation-schemes?isTemplate=true`): cada elemento debe traer `nodeCount` (total de nodos), `activityCount` (hojas), `rootNodes` (nombre y `weightPercentage` de los nodos de primer nivel, máximo 8) y `scaleMin`, `scaleMax`, `passingScore`, `decimalPlaces`. Revisa `EvaluationSchemeSummaryResponse` y agrega lo que falte sin romper a los demás consumidores.
- **Guardar la estructura de una clase como plantilla:** confirma que `clone` con `asTemplate = true` desde un esquema de clase produce una plantilla sin `ClassId` ni `AcademicPeriodId` y sin calificaciones, notas ni entregas; si copia algo de más, corrígelo. **Usar una plantilla en una clase:** confirma que `clone` con `targetClassId` y `targetPeriodId` crea un esquema nuevo, con los pesos válidos, sin calificaciones; repórtalo.
- Pruebas: editar y borrar solo plantillas, nombre duplicado, permisos, lista con los campos nuevos, y que la plantilla clonada de una clase no arrastra datos de estudiantes.

## Bloque 5. Conocimiento, contratos y reporte

- Actualiza `lenio-producto.md` y las capas de habilidades de la IA si mencionan pesos de asistencia, o dónde viven las plantillas (ahora: Configuración → Espacio → Preferencias académicas, con dos preferencias: sistemas de valoración y estructuras de evaluación). Sube `KnowledgeVersion` y avísame para actualizar mi `appsettings.json`.
- La herramienta de IA `create_grading_template` debe seguir funcionando con los cambios (decimales 0 a 2, sin pesos de asistencia, nombre duplicado, permisos). Ajusta sus pruebas si hace falta.
- Documentación de la API (comentarios XML y respuestas `ProducesResponseType`) al día.
- Todas las suites pasan (`Lenio.Domain.Tests`, `Lenio.Application.Tests`, `Lenio.Infrastructure.Tests`, `Lenio.Api.Tests`; si las pruebas de integración fallan por el entorno compartido, dilo y separa cuáles son preexistentes) y `Lenio.Api` compila en Release.

## Entrega

Reporte breve con: los cinco commits, las migraciones y su efecto en datos existentes, el contrato final de cada endpoint nuevo o cambiado (con ejemplo de JSON), el cálculo final del porcentaje de asistencia, cómo se calcula `sourceTemplateModified`, qué pasó con el borrado (código de respuesta), las decisiones que tomaste y no estaban en este texto, la nueva `KnowledgeVersion`, y las pruebas ejecutadas. Si necesitas una decisión de negocio, pregúntame; no inventes.
