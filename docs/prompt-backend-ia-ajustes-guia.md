# Prompt para la IA del backend: ajustes a la guía de producto y dos detalles de la herramienta de eventos

Copia todo lo que está debajo de la línea y pégalo en la otra IA. Es un complemento del prompt de contexto y herramientas que ya enviaste: no lo reemplaza.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Mientras trabajabas en la tarea de contexto enriquecido y herramientas, **yo edité a mano estos archivos del backend**, así que tu copia puede estar desactualizada. Antes de tocar nada, haz `git status` y `git diff` y lee el estado actual en disco. **No sobrescribas mis cambios**: intégralos con los tuyos.

## 1. Guía de producto (`src/Lenio.Api/Ai/Knowledge/lenio-producto.md`)

Cambios que ya están hechos en el archivo (verifícalos y conserva su sentido):

- **Equipos:** comparten entre sí clases, archivos y documentos.
- **Lenio Lab:** se quitó la "estrategia de generación" (eran los tipos de documento anteriores; hoy son tarea, formato, guía y taller). No existe el concepto de "instancias de formatos"; la guía le dice a la IA que no use ese término.
- **Inbox:** será mensajería por canales y nada más; hoy no envía ni recibe mensajes reales.
- **Planes:** sección con Lite (gratis), Go, Pro y School con sus límites y beneficios, sin precios (la IA remite a la página de planes). Agentes e imágenes están en los planes pero todavía no están disponibles.
- **"Cómo responder sobre Lenio":** no afirmar permisos de un miembro sobre clases de otros docentes (los gestionan el docente de la clase y los administradores); sobre planes, usar solo lo descrito y remitir a planes o facturación.
- **Capacidades:** puede crear eventos personales con aprobación (`create_calendar_event`).

Lo que tienes que hacer:

1. Integra en el mismo archivo lo que tu tarea anterior necesita agregar (las herramientas `get_workspace_info`, `get_curriculum`, `get_class_details`: cuándo usarlas y que no puede consultar estudiantes, notas ni asistencia). Mantén una sola sección "Lo que SÍ puedes hacer" sin duplicar.
2. Sube `Ai:Knowledge:KnowledgeVersion` (por ejemplo a `1.1.0`) **en `appsettings.example.json`**. `appsettings.json` real no está en git y no lo toques ni lo leas; dime en el reporte el valor nuevo para que lo cambie yo.
3. Si hay pruebas que verifican el contenido o la versión de la guía, actualízalas.
4. Haz un commit propio para la guía, aparte de los de código.

## 2. Nivel Básico (ya editado por mí en `AiSystemPromptBuilder.cs`, commit `9603db1`)

Agregué una capa `[NIVEL DE ACCESO: BÁSICO]` en el prompt cuando el consentimiento es `Basic`: explica que la IA no ve el trabajo de la persona y, si lo necesita, le indica activar "Contexto de mi trabajo" con el enlace `lenio:privacidad-ia` (el frontend lo convierte en un enlace a Privacidad del espacio). Verifica que tus cambios no la rompan, que siga apareciendo solo con `Basic` y que `None` siga sin llamar al proveedor. Agrega una prueba que lo compruebe (el prompt con `Basic` contiene `lenio:privacidad-ia`; con `WorkContext` no).

## 3. Dos detalles de `create_calendar_event`

- El resumen de la tarjeta termina con doble punto ("9:00 a. m.."): corrígelo (no agregar punto si el texto ya termina en punto).
- El aviso de cruce de horario sale dos veces, dentro de `summary` y en `fields` ("Aviso"): déjalo solo en `fields`.

Añade o ajusta las pruebas correspondientes.

## 4. Decisión pendiente: NO la implementes todavía

La página pública de planes dice que Lite usa la IA "sin contexto previo" y que Go y Pro usan el contexto del espacio. Hoy el nivel de contexto depende solo del consentimiento de la persona, no del plan. **No cambies nada** por ahora; solo dime en el reporte dónde se tendría que agregar esa condición (qué archivo y qué función) y cuánto cambiaría, para que yo decida.

## Entrega

Reporte breve con: el estado en que encontraste cada archivo (qué había cambiado yo y qué cambiaste tú), la versión nueva de la guía, las pruebas ejecutadas (todas las suites) y compilación Release de `Lenio.Api`, los commits creados, y la respuesta al punto 4. Reglas de siempre: llaves solo en secretos; sin datos de estudiantes; nada inventado (si necesitas una decisión de negocio, pregúntame); si algo choca con el código existente, dímelo en el reporte.
