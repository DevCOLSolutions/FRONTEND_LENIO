# Prompt para la IA del backend: IA de Lenio, consentimiento del usuario, activación por el espacio y contexto según su nivel (versión definitiva)

Copia todo lo que está debajo de la línea y pégalo en la otra IA.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, ahora con su propio repositorio git). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Ya existe IA de Lenio (chat SSE con Gemini, herramientas de lectura, herramienta `create_calendar_event` con aprobación, capa de conocimiento, títulos automáticos). Esta tarea agrega (1) la **autorización explícita del usuario** antes de enviar datos a Gemini, (2) la **activación de la IA por el espacio** en espacios institucionales, que debe hacerla primero un propietario o administrador, y (3) que el contexto personal dependa de ambas. No toques el frontend (lo adapto yo a lo que reportes). Cuando termines, haz un commit por tema en el repositorio del backend con mensajes en español; no hagas push.

## Problema

Hoy viaja a Gemini sin autorización explícita: los mensajes, el nombre de pila, el tipo y país del espacio, los códigos de las áreas, el contexto de pantalla (nombre, asignatura y grado de la clase) y los resultados de las herramientas (clases, agenda, nombres de archivos). Hay que pedir permiso y respetarlo en el servidor.

## Decisiones ya tomadas por el dueño del producto (no las cuestiones)

1. Los términos de servicio y la política de privacidad los redactó CETI Team y **aún los revisa un abogado**: el texto puede cambiar. Por eso la versión del texto (`Ai:Consent:Version`) y los enlaces son configuración, no constantes.
2. En espacios **institucionales**, la IA está **desactivada hasta que un propietario o administrador la active** para el espacio; después cada docente acepta su propio consentimiento. En espacios **personales** no hay paso de activación: el propio usuario es el propietario.
3. Al retirar el consentimiento **se conservan** las conversaciones guardadas, hasta que la persona las borre.
4. **El apellido nunca se envía a Gemini**, en ningún nivel: ni en el prompt, ni en la vista previa, ni en los resultados de herramientas, ni en los logs.

## Niveles (enum cerrado, no una lista libre)

`AiConsentLevel`: `None = 0`, `Basic = 1`, `WorkContext = 2` (incluye Basic).

- **`None`**: el chat **no responde** (`403`, código `Ai.ConsentRequired`). No se llama a Gemini ni se guarda el mensaje.
- **`Basic`**: viaja solo el mensaje del usuario, el historial de esa conversación, la identidad, el conocimiento del producto, las reglas de seguridad y la fecha y hora actuales (con la zona del espacio). **No** viaja: nombre de pila, áreas, tipo/país/nombre del espacio, rol, plan, contexto de pantalla (`classId`, `documentId`, `screen`) ni ningún resultado de herramienta. **Las herramientas no se ofrecen al modelo** (ni de lectura ni de escritura).
- **`WorkContext`**: todo lo que ya se envía hoy, más lo que agregaremos después (áreas por nombre, resumen de clases, etc.). Las herramientas se ofrecen según `Ai:Tools:Enabled` y `Ai:Tools:AllowWrite`.

Regla de oro: el nivel se lee **del servidor en cada mensaje**; nunca del cliente. Si el cliente manda campos de contexto con el nivel `Basic`, se ignoran sin error.

## Modelo de datos

Entidad `AiConsent` (una fila por usuario, no por espacio: es una decisión personal sobre sus datos):

| Campo | Notas |
|---|---|
| `UserId` | único |
| `Level` | `AiConsentLevel` |
| `PolicyVersion` | versión del texto aceptado (ver `Ai:Consent:Version`) |
| `AcceptedAtUtc`, `UpdatedAtUtc` | |
| `WithdrawnAtUtc` | `null` mientras esté vigente |

Más una tabla de historial `AiConsentEvent` (append-only): `UserId`, `Action` (`Granted`, `Changed`, `Withdrawn`), `FromLevel`, `ToLevel`, `PolicyVersion`, `AtUtc`. **Nunca** guardes ni registres contenido de mensajes ni datos de contexto aquí.

Migración EF con `[DbContext(typeof(LenioDbContext))]` y `[Migration(...)]`, aplicada de inmediato (`dotnet ef database update --project src/Lenio.Infrastructure --startup-project src/Lenio.Infrastructure`) y verifica que las tablas existen. Sigue las convenciones del proyecto (entidades sin setters públicos, `PublicEntity` donde corresponda con `base(id)` para que `PublicId` no quede vacío).

### Usuarios que ya existen

Empiezan en `None`: nadie queda autorizado por defecto, aunque ya haya usado la IA.

## Activación por el espacio (espacios institucionales)

Entidad `WorkspaceAiSetting` (una fila por espacio): `WorkspaceId` único, `IsEnabled` (por defecto `false` para espacios institucionales), `EnabledByUserId`, `EnabledAtUtc`, `DisabledAtUtc`. Para espacios `Personal` el valor efectivo es siempre `true` y no se puede apagar (no hay fila o se ignora).

- `GET workspaces/{workspaceId}/ai/settings` → `{ isEnabled, canManage, workspaceType, enabledAtUtc, enabledByName? }`. Cualquier miembro puede leerlo (`canManage` = es propietario o administrador). `enabledByName` solo si quien lo activó sigue siendo miembro; usa el nombre de pila, nunca el apellido.
- `PUT workspaces/{workspaceId}/ai/settings` con `{ "isEnabled": true|false }`: solo propietario o administrador (`403` `Ai.Forbidden` para los demás). En espacios personales responde `400` `Ai.SettingNotApplicable`. Registra quién y cuándo (auditoría sin contenido).
- En el chat, antes de mirar el consentimiento del usuario: si el espacio es institucional y no está activado, responde `403` `Ai.WorkspaceDisabled`. Orden de comprobaciones: membresía → espacio activado → consentimiento del usuario → créditos → proveedor.
- Las acciones pendientes (`confirm`) en un espacio desactivado fallan igual con `Ai.WorkspaceDisabled`.
- Desactivar el espacio **no borra** conversaciones; los miembros dejan de poder usar la IA ahí. `GET ai/consent` no cambia (el consentimiento es personal y vale en todos los espacios donde la IA esté activada).

## Versión del texto

`Ai:Consent:Version` (por ejemplo `"1.0.0"`), `Ai:Consent:TermsUrl` y `Ai:Consent:PrivacyUrl` en `appsettings.json` y también en `appsettings.example.json` (los enlaces quedan vacíos hasta que el abogado apruebe los textos; el frontend los oculta si vienen vacíos). `GET ai/consent` devuelve también `termsUrl` y `privacyUrl`. **Importante**: `appsettings.json` está fuera de git (trae llaves reales); no pegues ninguna llave en el ejemplo. Si la versión guardada de un usuario es distinta de la vigente, su nivel efectivo es `None` hasta que vuelva a aceptar (`requiresReconsent = true` en la respuesta). Cambiar de versión no borra su historial.

## Endpoints (`[Authorize]`, prefijo `api/v{version}`)

- `GET ai/consent` → `{ level, policyVersion, currentPolicyVersion, requiresReconsent, acceptedAtUtc, withdrawnAtUtc }`. `level` es lo que está guardado; `effectiveLevel` es lo que el servidor aplicaría hoy (`None` si requiere reconsentimiento o está retirado).
- `PUT ai/consent` con `{ "level": "Basic" | "WorkContext", "policyVersion": "..." }`:
  - Rechaza (`400`, `Ai.ConsentVersionMismatch`) si `policyVersion` no es la vigente: así nadie acepta un texto viejo.
  - Rechaza `None` por este camino (para retirar se usa `DELETE`).
  - Idempotente; registra un `AiConsentEvent` solo si algo cambió.
- `DELETE ai/consent` → retira la autorización (`Level = None`, `WithdrawnAtUtc`). Efecto inmediato: el siguiente mensaje del chat ya recibe `Ai.ConsentRequired`. **No** borra conversaciones.
- `DELETE ai/conversations` → borra **todas** las conversaciones guardadas del usuario en todos los espacios donde sea miembro (mensajes y acciones pendientes incluidos; usa la misma lógica que el borrado individual). Devuelve el número de conversaciones eliminadas. Nunca toca las de otros usuarios.
- `GET workspaces/{workspaceId}/ai/context-preview` → texto exacto del **contexto personal** que se enviaría hoy a Gemini con el nivel efectivo del usuario en ese espacio, armado con el mismo código que usa el chat (reutiliza `AiSystemPromptBuilder`; no dupliques la lógica): una lista de líneas `{ label, value }` legibles (por ejemplo `Nombre: Camila`, `Espacio: Personal`, `Áreas: Matemáticas, Lengua Castellana`), sin la identidad, el conocimiento ni las reglas de seguridad. Con `Basic` o `None` devuelve la lista vacía y `level`. Pasa los textos del usuario (nombres de clases, etc.) por el mismo saneamiento que el prompt.

## Cambios en el chat

1. Al inicio de `POST workspaces/{id}/ai/chat`, antes de crear conversación, descontar créditos o llamar a Gemini: leer el nivel efectivo. Con `None` responde `403` `Ai.ConsentRequired` (con `ProblemDetails` normal, no SSE). Con `Basic` o `WorkContext`, continúa.
2. Pasa el nivel a `AiSystemPromptBuilder`: con `Basic` omite las capas de contexto del espacio (excepto fecha y hora), el nombre, las áreas y el contexto de pantalla.
3. Con `Basic`, `GetEnabledDeclarations()` devuelve lista vacía: el modelo no recibe herramientas. Con `WorkContext`, igual que hoy.
4. Con `Basic`, el campo `kind` y `skills` del request siguen funcionando (son instrucciones, no datos personales).
5. El título automático (si ya está implementado) no cambia: usa solo el primer mensaje y la primera respuesta.
6. Si el nivel baja a mitad de una conversación, los mensajes anteriores siguen guardados pero ya no se reenvían los resultados de herramientas antiguos que contengan datos del espacio: reenvía solo el texto de usuario y de asistente.
7. Confirmar o rechazar una acción pendiente (`confirm`/`reject`) con nivel `Basic`/`None`: no ejecuta nada (la acción pasa a `Failed` con `Ai.ConsentRequired`).

## Seguridad y registro

- Los logs nunca incluyen mensajes, respuestas, nombres ni contexto: solo ids públicos, nivel, versión y códigos de error.
- `PUT`/`DELETE` de consentimiento quedan auditados con `AiConsentEvent`; considera reutilizar `UserAuditLog` si ya existe un patrón para eventos de cuenta, pero sin copiar datos personales.
- Límite de frecuencia razonable en `PUT/DELETE ai/consent` (por ejemplo 10 por minuto), con el mismo mecanismo de `Ai:Limits`.
- Códigos de error nuevos: `Ai.ConsentRequired` (403), `Ai.ConsentVersionMismatch` (400), `Ai.WorkspaceDisabled` (403), `Ai.Forbidden` (403), `Ai.SettingNotApplicable` (400).

## Pruebas

- Usuario nuevo: `GET ai/consent` devuelve `None`; chat devuelve `403 Ai.ConsentRequired` y no llama al proveedor ni descuenta créditos.
- `PUT` con `Basic`: el prompt enviado al proveedor **no** contiene el nombre, las áreas, el tipo/país del espacio ni el contexto de pantalla, y no se envían herramientas.
- `PUT` con `WorkContext`: el prompt incluye lo que incluye hoy y se ofrecen las herramientas.
- Cambiar `Ai:Consent:Version`: el usuario pasa a `requiresReconsent` y el chat vuelve a bloquear hasta aceptar la nueva.
- `PUT` con versión antigua: `400 Ai.ConsentVersionMismatch`.
- `DELETE ai/consent`: el siguiente mensaje se bloquea; las conversaciones siguen.
- `DELETE ai/conversations`: borra solo las del usuario autenticado; otro usuario no pierde nada.
- `context-preview`: coincide con lo que realmente se arma en el prompt para el mismo nivel; con `Basic` vacío.
- Cliente manda `context.classId` con `Basic`: se ignora, no se consulta la clase.
- Espacio institucional sin activar: el chat responde `403 Ai.WorkspaceDisabled` aunque el usuario tenga consentimiento; un miembro no puede activarlo; un administrador sí; tras activar, el chat sigue exigiendo el consentimiento del usuario.
- Espacio personal: no requiere activación y `PUT ai/settings` responde `Ai.SettingNotApplicable`.
- Desactivar el espacio conserva las conversaciones.
- El apellido no aparece en ningún prompt, vista previa ni resultado de herramienta (prueba con un usuario cuyo apellido sea reconocible y busca esa cadena en el prompt enviado al proveedor).
- `confirm` con `Basic`: no ejecuta.
- Auditoría: cada cambio genera su `AiConsentEvent` y ningún log contiene contenido de usuario.

## Entrega

Reporte con: migraciones aplicadas (nombre y cómo replicarlas), los contratos reales de `GET/PUT/DELETE ai/consent`, `GET/PUT workspaces/{id}/ai/settings`, `DELETE ai/conversations` y `context-preview` con ejemplos de respuesta, qué cambió exactamente en el prompt según el nivel (lista de capas y campos), las pruebas ejecutadas (todas las suites) y la compilación Release de `Lenio.Api`, y los commits creados. Reglas de siempre: la llave de Gemini solo en secretos; sin datos de estudiantes; nada inventado en el código (si necesitas un valor de negocio, pregúntame); si algo choca con el código existente, dímelo en el reporte en vez de decidir por tu cuenta.
