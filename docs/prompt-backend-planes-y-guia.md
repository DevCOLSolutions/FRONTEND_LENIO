# Prompt único para la IA del backend: planes, límites, guía de producto y ajustes finales de IA de Lenio

Copia todo lo que está debajo de la línea y pégalo en la otra IA. **Reemplaza** a los prompts `prompt-backend-planes.md` y `prompt-backend-ia-ajustes-guia.md` (no los envíes). Es la tarea final de planes y conocimiento.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` y `git diff` antes de empezar: yo edité a mano `src/Lenio.Api/Ai/Knowledge/lenio-producto.md` y `AiSystemPromptBuilder.cs` (commit `9603db1`); **no sobrescribas esos cambios, intégralos**. Si hay cambios sin commit que no son tuyos, no los toques. Todo lo que sigue son decisiones ya tomadas por el dueño del producto (no las cuestiones); si algo choca con el código existente, dilo en el reporte. No toques el frontend (yo lo adapto a tu reporte). Nunca leas ni pegues `appsettings.json` real ni secretos.

# PARTE 1. Guía de producto de la IA (`lenio-producto.md`)

Tus herramientas nuevas ya están en la guía. Falta:

1. **Reemplaza** el párrafo "Créditos de IA y planes" (hoy trae los planes viejos de la página pública) por exactamente este texto:

> **Créditos de IA y planes.** Conversar con la IA no gasta créditos; crear documentos con la IA sí. Todos los planes pueden usar el contexto del trabajo de la persona si ella lo autoriza. Los planes personales son:
> - **Lenio Lite (gratis):** 1 espacio de trabajo personal, 2 clases, 3 formatos, 500 MB de almacenamiento y 10 créditos de IA al mes, con el modelo rápido.
> - **Lenio Go:** hasta 3 espacios personales, 5 clases, 12 formatos, 10 GB y 30 créditos de IA al mes, con un modelo intermedio.
> - **Lenio Pro:** hasta 7 espacios personales, clases y formatos ilimitados, 30 GB y 100 créditos de IA al mes, con el modelo más capaz.
> - Todas las clases admiten hasta 60 estudiantes.
> - **Lenio School (instituciones):** un espacio institucional con gestión escolar, roles y permisos y administración centralizada, por plaza. Por ahora no incluye IA.
>
> Los agentes de IA (1 en Lite, 3 en Go, ilimitados en Pro) y la generación de imágenes (Pro) forman parte de los planes pero todavía no están disponibles: no los ofrezcas como algo que se pueda usar hoy. Los precios los muestra la página de planes; no los inventes ni los repitas de memoria.

2. En "Lo que todavía NO existe o NO puedes hacer" agrega: "En espacios institucionales de School no hay IA por ahora."
3. Verifica que sigan en el archivo, sin duplicar secciones: equipos comparten clases, archivos y documentos; no existe "estrategia de generación" ni "instancias de formatos" (no usar ese término); Inbox será mensajería por canales y nada más (hoy no envía mensajes); no afirmar permisos de un miembro sobre clases de otros docentes (los gestionan el docente de la clase y los administradores); sobre planes, usar solo lo descrito y remitir a la página de planes o a facturación para precios.
4. Sube `Ai:Knowledge:KnowledgeVersion` (por ejemplo a `1.2.0`) en `appsettings.example.json`. El `appsettings.json` real no lo toques: dime el valor nuevo en el reporte para que lo cambie yo.
5. Actualiza las pruebas que verifiquen el contenido o la versión de la guía. Commit propio.

# PARTE 2. Planes, límites e IA en institucionales

## Reglas de negocio (planes)

Planes personales (`UserPlanTier`: Lite, Go, Pro):

| | Lite | Go | Pro |
|---|---|---|---|
| Espacios personales (ya implementado: 1/3/7; no lo cambies) | 1 | 3 | 7 |
| Clases activas por usuario | 2 | 5 | ilimitadas |
| Formatos activos por usuario | 3 | 12 | ilimitados |
| Estudiantes por clase | 60 | 60 | 60 |
| Almacenamiento (ya implementado) | 500 MB | 10 GB | 30 GB |

1. **Límites de clases y formatos**, hoy inexistentes:
   - El conteo es **por usuario**, sumando todos sus espacios **personales** (los espacios institucionales no cuentan para este límite). Define con claridad "usuario" = el dueño de la clase/formato (docente), y usa el plan del propio usuario.
   - Cuentan solo los **activos**: las clases archivadas y las de la papelera no cuentan; los formatos (documentos de Lenio Lab) en la papelera tampoco. Archivar libera cupo.
   - Al intentar crear una clase o formato que supere el tope, la operación falla con un error de dominio estable (por ejemplo `Plan.ClassLimitReached` y `Plan.FormatLimitReached`, HTTP 403 o el que use el resto de la API para límites de plan) con un mensaje en español que invite a mejorar de plan y que incluya el tope y el plan actual.
   - También deben respetarse al **restaurar** de la papelera o **desarchivar** (si eso supera el tope, falla igual) y al **duplicar**/importar (`.lenio`) cuando se crea un formato nuevo.
   - Usuarios que ya superan el tope (datos existentes): no se borra ni se bloquea nada de lo que ya tienen; solo se impide crear más. Cuéntame en el reporte cuántos casos así hay en la base local si es consultable.
   - El plan efectivo sale del mismo servicio que usan los límites de espacios (`SubscriptionLimitChecker` o equivalente); reutilízalo, no dupliques la lógica.
   - Expón los límites y el uso actual en la respuesta de resumen del plan (`PlanSummaryResponse`/`PlanLimitsDto`): `MaxClasses`, `MaxFormats` (nulo = ilimitado), `MaxStudentsPerClass`, y el uso actual `ActiveClasses` y `ActiveFormats`, para que el frontend los muestre. Incluye lo mismo por plan en `BillingPlanResponse`.
2. **Tope de 60 estudiantes por clase para todos los planes.** Verifica si hoy existe algún tope (por ejemplo 40) en el código de inscripciones/importación; si existe, cámbialo a 60 y haz que el tope viva en un solo lugar configurable (no un número repetido). Si no existe, aplícalo en los puntos donde se agregan estudiantes a una clase (inscripción individual, importación masiva, uniones por código), con un error estable y un mensaje claro. No borres estudiantes existentes por superar el tope.
3. **IA en espacios institucionales: desactivada por ahora** (el plan School no incluye IA todavía).
   - `GET workspaces/{id}/ai/settings` para un espacio institucional devuelve `isEnabled = false`, `canManage = false` y un indicador `unavailableReason` (por ejemplo `"NotIncludedInPlan"`) en lugar de permitir activarla.
   - `PUT workspaces/{id}/ai/settings` en institucional responde `400` con `Ai.NotAvailableForPlan`; no se guardan activaciones. Si ya existían filas de activación para espacios institucionales, se ignoran (efectivo siempre `false`) sin borrarlas.
   - El chat en un espacio institucional responde `403` `Ai.WorkspaceDisabled` como hoy (o `Ai.NotAvailableForPlan`; elige uno y documéntalo), sin llamar a Gemini ni descontar créditos.
   - Hazlo detrás de una opción de configuración (`Ai:Institutional:Enabled`, por defecto `false`) para poder reactivarlo cuando School tenga IA, sin cambiar código.
4. **Textos de plan** en `PlanCatalog.cs`: actualiza las descripciones de Lite, Go y Pro para que no contradigan estas reglas (hoy hablan de "más espacios personales" y "gestión académica avanzada"); redáctalas de forma sobria y sin prometer funciones que no existen. Agentes de IA e imágenes no están disponibles todavía: no los menciones como disponibles.
5. **IA por plan (aclaración, sin cambios):** el contexto de trabajo y las herramientas de la IA siguen dependiendo **solo** del consentimiento de la persona, no del plan. Lo que sí cambia por plan es el modelo (`minPlan` del catálogo) y los créditos (10/30/100). No agregues ninguna condición de plan al contexto.

## Pruebas

- Lite crea 2 clases y la tercera falla; archivar una libera cupo; restaurar una archivada cuando se está en el tope falla; Pro crea sin tope; Go suma clases de sus 3 espacios y falla en la sexta.
- Lo mismo para formatos (3/12/ilimitados), incluyendo duplicar e importar.
- Un usuario que ya supera el tope no pierde nada y no puede crear más.
- Los espacios institucionales no consumen el cupo personal.
- Tope de 60 estudiantes: se alcanza con inscripción individual y con importación masiva (error estable, sin inscripciones parciales inconsistentes).
- IA en institucional: `ai/settings` y `PUT` como se describe; chat bloqueado sin llamar al proveedor ni descontar créditos; con `Ai:Institutional:Enabled = true` vuelve al comportamiento anterior.
- Respuestas de plan incluyen los límites y el uso actual.
- Todas las suites existentes pasan y `Lenio.Api` compila en Release.

Además, para **School** (espacio institucional): **clases y formatos ilimitados**, tope de 60 estudiantes por clase, y almacenamiento ya implementado; no apliques límites de clases ni formatos en espacios institucionales.

# PARTE 3. Ajustes finales de IA de Lenio

1. **Nivel Básico:** verifica que la capa `[NIVEL DE ACCESO: BÁSICO]` (que agregué en `AiSystemPromptBuilder.cs`) siga apareciendo solo con `Basic`, que `None` siga sin llamar al proveedor, y agrega una prueba: con `Basic` el prompt contiene `lenio:privacidad-ia`; con `WorkContext` no.
2. **`create_calendar_event`:** (a) el resumen de la tarjeta termina con doble punto ("9:00 a. m.."): corrígelo; (b) el aviso de cruce de horario sale dos veces, en `summary` y en `fields` ("Aviso"): déjalo solo en `fields`. Ajusta o agrega pruebas.
3. **Herramientas de escritura:** quedan disponibles en todos los planes personales (con aprobación), limitadas solo por modelo y créditos.

# Entrega

Reporte breve con: estado en que encontraste cada archivo (qué era mío y qué tuyo), versión nueva de la guía, dónde se aplican los límites (archivos y puntos de entrada), códigos de error nuevos, contratos nuevos de las respuestas de plan con ejemplos (`PlanSummaryResponse`, `BillingPlanResponse`), comportamiento de `ai/settings` en institucional (incluido el campo `unavailableReason`), qué tope de estudiantes existía antes y dónde vive ahora, pruebas ejecutadas (todas las suites) y compilación Release de `Lenio.Api`, y los commits creados (uno por tema, mensajes en español, sin push). Reglas de siempre: llaves solo en secretos; sin datos de estudiantes en la IA; nada inventado (si necesitas una decisión de negocio, pregúntame).
