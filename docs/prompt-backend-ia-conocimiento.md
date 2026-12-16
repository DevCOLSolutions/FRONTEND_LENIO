# Prompt para la IA del backend: IA de Lenio, conocimiento del producto y títulos automáticos

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Ya implementaste la fase 1 de IA de Lenio (`Features/AI`, `GeminiAiProvider`, `AiSystemPromptBuilder`, `AiChatOrchestrator`). Esta tarea tiene dos partes. No toques el frontend.

Contexto de lo que ya hicimos tú y yo después de tu entrega (para que no lo pises): `Ai:Tools:Enabled` se deduplica en `ToolRegistry`; el prompt recibe el nombre de pila del usuario (`userFirstName`); `IdentityPrompt` en `appsettings.json` ahora le dice que no se presente por iniciativa propia y que no repita saludos. Conserva esos cambios. El registro `Gemini 400 detail` en `GeminiAiProvider` es solo diagnóstico: puedes dejarlo, pero que nunca escriba mensajes del usuario.

## Parte 1. Conocimiento del producto

El modelo conversa bien pero no sabe cómo funciona Lenio, qué puede hacer ni qué no debe afirmar. Hay que dárselo como una capa más del prompt del sistema.

- El contenido está escrito en `C:\Users\cetit\Desktop\Lenio\frontend\docs\conocimiento-ia-lenio.md`. **Solo la sección "Texto que carga el backend"** (desde `[CONOCIMIENTO DE LENIO]` hasta antes de "Lo que no pude confirmar"). No cargues la lista final "Lo que no pude confirmar". Las marcas `[Por confirmar]` que están dentro del texto sí se quedan: el modelo debe interpretarlas como "no estoy seguro de esto" y decirlo así.
- Guárdalo en el backend como archivo de texto versionado, por ejemplo `src/Lenio.Api/Ai/Knowledge/lenio-producto.md`, incluido en la salida de compilación (`CopyToOutputDirectory`) o como recurso embebido. **No lo pegues dentro de `appsettings.json`**: es largo y debe poder editarse como documento.
- Léelo una sola vez (caché en memoria; recárgalo si cambia el archivo en desarrollo) detrás de una interfaz (`IAiKnowledgeProvider`) para poder probar con un texto falso.
- En `AiSystemPromptBuilder` agrégalo como capa nueva, **entre la identidad (capa 1) y el contexto del espacio (capa 2)**. Las reglas de seguridad siguen siendo la última capa y no se anulan. Conserva el orden: lo estático primero (identidad, conocimiento) y lo que cambia por usuario o pantalla después; así el proveedor puede reutilizar el prefijo.
- Registra la versión del conocimiento en `Ai:Assistant:KnowledgeVersion` y guárdala junto con la de la identidad en cada mensaje del asistente (donde ya guardas la versión del prompt), para saber con qué texto respondió.
- Tratamiento de datos: el texto del conocimiento es contenido propio de Lenio, no datos de usuario. Nunca lo mezcles con datos de estudiantes.
- Regla nueva en la capa de seguridad (al final): si algo no aparece en el conocimiento, la IA debe decir que no está segura y no inventar pantallas, botones, precios, fechas de lanzamiento ni funciones; lo que figura como "todavía NO existe" no se ofrece como disponible.
- Prueba unitaria: el prompt contiene la capa de conocimiento en la posición correcta; sin archivo configurado no se rompe el chat (capa omitida y un aviso en el log, sin contenido de usuarios).

## Parte 2. Título de la conversación generado por la IA

Hoy el título de una conversación sale del primer mensaje cortado. Queremos que lo ponga la IA.

- Cuando termina la **primera respuesta completa** de una conversación nueva (no cuando se corta o se cancela), genera un título de 3 a 6 palabras, en español, sin comillas ni punto final, que resuma el tema. Hazlo con una llamada **no streaming** al mismo proveedor, con un modelo barato (configurable en `Ai:TitleModel`, por defecto el modelo predeterminado del catálogo), timeout corto configurable (`Ai:Limits:TitleTimeoutSeconds`, por ejemplo 8) y sin herramientas.
- Entrada: solo el primer mensaje del usuario y la primera respuesta, cortados a un máximo razonable de caracteres (`Ai:Limits:TitleInputMaxChars`). No uses datos de otros mensajes.
- Sanea la salida: una sola línea, máximo 60 caracteres, sin saltos de línea, sin markdown, sin comillas.
- **Costo**: no cuesta créditos al usuario. Cuenta los tokens en `AiUsage` aparte (por ejemplo una columna o un tipo de uso `Title`) para poder medirlo, pero no descuentes créditos.
- Orden en el SSE: emite un evento nuevo **antes de `done`**:
  ```
  event: title
  data: {"conversationId":"...","title":"Taller de fracciones"}
  ```
  Si la generación falla o se pasa del timeout, no falles el chat: deja el título provisional (primer mensaje cortado, como hoy), no emitas el evento y registra un aviso sin contenido del usuario.
- Persistencia: guarda el título en la conversación. Si el usuario ya lo renombró con `PATCH`, **nunca lo sobrescribas** (añade un indicador, por ejemplo `TitleSetByUser`, y respétalo; migración EF aplicada de inmediato como siempre).
- Solo la primera vez: no regeneres el título en los mensajes siguientes.
- Cancelación: si el cliente cierra la conexión mientras se genera, no se guarda nada a medias.
- Pruebas: título generado y persistido; título del usuario no se sobrescribe; fallo del proveedor deja el título provisional y el chat termina bien; no se cobran créditos por el título.

## Parte 3. Repeticiones en las respuestas

El usuario abrió varias conversaciones nuevas y con un simple "hola" recibió exactamente la misma respuesta. Ya endurecí el texto de identidad. Además:

- Revisa si la petición a Gemini envía `generationConfig`. Si no envía nada, deja el valor por defecto del modelo (para la serie Gemini 3 Google recomienda no bajar la temperatura por debajo de 1.0: bajarla produce respuestas repetidas y bucles). Agrega la sección configurable `Ai:Generation` (`Temperature`, `TopP`, `MaxOutputTokens`) que se envíe solo cuando tenga valor, para poder ajustar sin recompilar.
- Reporta qué valor usa hoy cada modelo y confirma que **no** estás mandando una temperatura baja.
- Confirma que el historial que se manda a Gemini no duplica el último mensaje del usuario (que no salga dos veces en `contents`).

## Entrega

Entrégame un reporte con:
1. Migraciones aplicadas (nombre) y cómo replicarlas.
2. Dónde quedó el archivo de conocimiento, cómo se carga y cómo se versiona.
3. El evento `title` con un ejemplo real y cuándo se emite.
4. Valores de `generationConfig` que se envían hoy.
5. Pruebas ejecutadas (todas las suites) y compilación Release de `Lenio.Api`.

Reglas: la llave de Gemini solo en secretos; nunca registres mensajes del usuario ni respuestas del asistente en logs; no inventes datos del producto: si el texto de conocimiento tiene algo que no te cuadra con el código, dímelo en el reporte en vez de corregirlo tú.
