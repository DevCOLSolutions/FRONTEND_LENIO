# Prompt para la IA del backend: límites por plan, IA en espacios institucionales y textos de planes

Copia todo lo que está debajo de la línea y pégalo en la otra IA. Complementa los prompts de IA anteriores; no los reemplaza. Espera a terminar los anteriores antes de empezar, para no pisar archivos.

---

Trabajas en el backend .NET de Lenio (`C:\Users\cetit\Desktop\Lenio\backend`, repositorio git propio). Lee primero `AGENTS.md` y `src/Lenio.Domain/DomainConventions.md`. Haz `git status` antes de empezar; si hay cambios sin commit que no son tuyos, no los toques. Todo lo siguiente son decisiones ya tomadas por el dueño del producto (no las cuestiones); si algo choca con el código existente, dilo en el reporte.

## Reglas de negocio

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

## Entrega

Reporte breve con: dónde se aplican los límites (archivos y puntos de entrada), los códigos de error nuevos, los contratos nuevos de las respuestas de plan con ejemplos, el comportamiento de `ai/settings` en institucional, qué tope de estudiantes existía antes y dónde vive ahora, pruebas ejecutadas y compilación, y los commits creados (uno por tema, mensajes en español, sin push). Reglas de siempre: llaves solo en secretos; sin datos de estudiantes en la IA; nada inventado (si necesitas una decisión de negocio, pregúntame).
