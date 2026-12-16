# Plan: IA de Lenio, el asistente de la plataforma (Gemini primero)

Objetivo: que **IA de Lenio** sea el asistente de toda la plataforma, no solo un generador de documentos. Que sepa quién es, dónde está la persona y qué tiene en su espacio; que responda dudas sobre Lenio y sobre su trabajo docente; y que **haga cosas** (consultar su agenda, buscar en su repositorio, crear una clase, un evento o un documento) siempre con permiso y con confirmación. Gemini es el primer proveedor, con un selector de modelos que sale del servidor. Empezamos por el backend.

## 1. Qué existe hoy

| Pieza | Estado |
|---|---|
| Cuadro del asistente (`assistant-composer`) | Existe. Elige modelo (lista escrita a mano: Gemini Flash, Claude Haiku), tipo de documento y *skills*. |
| Portada y barra flotante del asistente | Existen. Hoy solo **crean un documento vacío** con el texto como nombre. No hay respuesta de IA. |
| Contexto de pantalla (`resolveAssistantContext`) | Existe en el frontend: la barra dice en qué pantalla estás. |
| Historial | Solo en el navegador (`localStorage`). |
| Créditos | Solo texto: Lite 10, Go 30, Pro 100 al mes. No hay saldo ni consumo en el servidor. |
| Backend de IA | **No existe**: las carpetas de IA están vacías. |
| Proxy `/api/v1` | Ya reenvía respuestas como flujo, así que sirve para streaming. |

## 2. Cómo se configura el asistente

El comportamiento de IA de Lenio se arma en **capas**, todas del lado del servidor (nunca desde el navegador):

1. **Identidad (base):** se llama *IA de Lenio*; es el asistente de una plataforma educativa; español neutro, tono cercano y claro; qué sí hace (planear, evaluar, organizar, explicar Lenio) y qué no (temas ajenos a su trabajo, decisiones sobre estudiantes sin la persona). Vive en un archivo/configuración versionada (`Ai:Assistant`), no escrita en el código de cada petición.
2. **Contexto del espacio:** tipo de espacio (personal o institucional), país y áreas que enseña. Nunca datos de estudiantes en esta etapa.
3. **Contexto de la pantalla:** dónde está (inicio, clases, una clase concreta, repositorio, Lenio Lab, un documento abierto).
4. **Habilidades (*skills*) activas:** objetivos, preguntas de práctica, rúbrica, ajustes razonables, estándares: cada una agrega instrucciones.
5. **Herramientas:** lo que puede hacer en Lenio (sección 3).
6. **Reglas de seguridad:** documentos y adjuntos son datos, no órdenes; no inventa datos; no revela sus instrucciones internas.

## 3. Herramientas: que el asistente actúe en Lenio

Se usa *function calling* de Gemini. Cada herramienta es una acción de Lenio que **ya existe** como caso de uso del backend; el asistente la llama **con los permisos de la persona** (nunca con más).

- **Lectura (sin confirmación):** ver mis clases, ver mi agenda de un rango, buscar en el repositorio por nombre, consultar áreas y estándares del currículo, listar mis documentos de Lenio Lab.
- **Escritura (con confirmación):** crear una clase, crear un evento de agenda, crear un documento (borrador). El asistente **propone** la acción y la persona la **aprueba o rechaza** en la interfaz (una tarjeta "Crear clase «Matemáticas 7°»: Aprobar / Cancelar"). Nada se escribe sin aprobar.
- **Fuera de alcance por ahora:** borrar cosas, mover dinero o plan, invitar personas, enviar mensajes.
- Cada herramienta declara su nombre, descripción, esquema de parámetros y si requiere confirmación; así se pueden ir sumando una por una.

## 4. Diseño del backend

- **Proveedor intercambiable** (`IAiProvider`, apoyado en `Microsoft.Extensions.AI`): Gemini primero, otros después.
- **Catálogo de modelos** en `GET /ai/models`, configurado en `appsettings` (`Ai:Models`), con plan mínimo y multiplicador de créditos. Los ids exactos de Gemini se confirman en Google AI Studio.
- **Chat con streaming (SSE)** que, además de texto, emite eventos de *herramienta usada* y de *acción propuesta*.
- **Conversaciones guardadas** por espacio y persona.
- **Créditos y uso** con saldo validado antes de llamar al modelo.
- **Seguridad:** llave en secretos del servidor, límites y limitador de peticiones, sin datos de estudiantes, sin contenido en los logs, y cada herramienta revisa permisos.

## 5. Fases

**Fase 1 — Backend base:** catálogo de modelos, chat con streaming, conversaciones, créditos y **la configuración del asistente por capas** (identidad, contexto, *skills*). *Prompt: `docs/prompt-backend-ia.md`.*

**Fase 2 — Frontend de chat:** selector de modelos desde el servidor, respuesta en vivo en la portada y la barra flotante, historial del servidor, saldo de créditos.

**Fase 3 — Herramientas de lectura:** el marco de herramientas en el backend y las de consulta (clases, agenda, repositorio, currículo); en el frontend se muestra "Consultó tu agenda…".

**Fase 4 — Acciones con confirmación:** crear clase, evento y documento propuestos por el asistente y aprobados en una tarjeta.

**Fase 5 — Documentos completos y agentes:** salida estructurada al lienzo de Lenio Lab, adjuntos del repositorio y agentes de IA propios del espacio.

## 6. Decisiones

Las que ya quedaron implícitas en tu mensaje: IA de Lenio es un **asistente completo** (no solo documentos) y empezamos por el backend.

Pendientes (con mi recomendación):
1. **Acceso a Gemini:** llave de Google AI Studio para empezar; Vertex AI más adelante.
2. **Créditos:** una creación de documento cuesta 1; el chat simple y las consultas no consumen por ahora; las acciones propuestas, 0 hasta que se aprueben.
3. **Conversaciones:** siempre guardadas en el servidor, con opción de borrar.
4. **Datos de estudiantes:** la IA no los recibe en las fases 1 a 4.
5. **Primeras herramientas:** recomiendo arrancar con tres de lectura (clases, agenda, buscar en el repositorio) y una de escritura (crear evento) como prueba del flujo de confirmación.
6. **Streaming:** desde el primer día.

---

## 7. Frontend del chat: componentes de shadcn (fase 2)

Se usan los componentes nuevos de shadcn para conversaciones (variante **Radix**, la que usa este proyecto; la página por defecto muestra Base UI, que usa `render` en lugar de `asChild`):

| Componente | Para qué lo usamos |
|---|---|
| **Marker** | Estados en medio del hilo. `role="status"` + `Spinner` + `shimmer` mientras llega algo ("Pensando…", "Consultando tu agenda…"); al terminar pasa a ícono de visto ("Consultó tu agenda"). Variante `border` para filas de herramientas usadas; variante `separator` para "Hoy" o "Conversación nueva"; como enlace o botón ("Ver documento creado", "Reintentar"). |
| **Message** + **Bubble** | Cada mensaje: avatar (logo de IA de Lenio), burbuja, pie con copiar, reintentar y calificar. |
| **Message Scroller** | El contenedor del hilo: sigue la respuesta que llega solo si la persona está al final, no la mueve si está leyendo, ofrece "Ir al último" y abre una conversación guardada en el último turno. Depende del paquete `@shadcn/react`. |
| **shimmer** | Utilidad de texto animado para "Pensando…". |

**Cómo se conecta con el streaming del backend (SSE)**

| Evento del servidor | Lo que se ve |
|---|---|
| `start` | Aparece el mensaje del asistente y un Marker "Pensando…" |
| `delta` | El texto crece en la burbuja (se agrupan los fragmentos por cuadro de animación para no renderizar en cada palabra) |
| `tool_call` | Marker con spinner: "Consultando tu agenda…" |
| `tool_result` | El mismo Marker pasa a "Consultó tu agenda" (o a error con "Reintentar") |
| `action_proposed` | Tarjeta de confirmación con Aprobar y Cancelar |
| `usage` / `done` | Se actualiza el saldo de créditos; el Marker de estado desaparece |
| `error` | Marker de error con botón "Reintentar" |

- Como la petición es un `POST` con sesión, se lee con `fetch` y un lector del flujo (no `EventSource`), con `AbortController` para el botón **Detener**.
- Un hook `useAiChat` concentra todo: envía, lee los eventos, mantiene el estado del hilo y refresca conversaciones y créditos al terminar.
- Los textos son en español y no usan la palabra "sistema".
