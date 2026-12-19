# Prompt para el backend: tope de espacios personales según el plan

Trabaja en una rama nueva del backend, `feat/tope-espacios-personales`, creada desde `dev` (después de `git fetch`). No es una ronda de otra tarea.

## El problema

Los planes ya definen cuántos espacios personales puede tener cada persona: `PlanCatalog.GetLimits(tier).MaxPersonalWorkspaces`
(Lite 1, Go 3, Pro 7). El frontend ya muestra la disponibilidad con ese número (el selector «Nuevo espacio» dice cuántos espacios personales
puede crear la persona según su plan). Pero `CreateWorkspaceCommandHandler` ignora el plan: si la persona ya tiene **un** espacio personal,
responde `409 Workspace.PersonalLimitExceeded` («You can only create one personal workspace.»), aunque su plan permita 3 o 7.
Resultado: alguien con plan Go o Pro ve «puedes crear más» y el servidor se lo rechaza.

## Qué necesito

1. En `CreateWorkspaceCommandHandler`, para `Type == Personal`, reemplaza la regla fija «máximo 1» por el tope del plan:
   - Obtén el plan con `IUserPlanProvider.GetUserPlanTierAsync(userId)` (igual que hace `SubscriptionLimitChecker`) y el tope con
     `PlanCatalog.GetLimits(tier).MaxPersonalWorkspaces`. **No dupliques los números** (1/3/7): la única fuente es `PlanCatalog`.
   - Cuenta los espacios personales de los que la persona es **propietaria** (`OwnerId == userId && Type == Personal`), igual que hoy.
     Revisa y dime si el conteo incluye espacios archivados: el frontend cuenta todos los espacios personales que le lista `GET /workspaces`,
     así que el servidor y la lista deben coincidir. Si hay diferencia, dímelo en el reporte antes de decidir.
   - Si `conteo >= tope`, responde `403 Forbidden` con el código **`Plan.PersonalWorkspaceLimitReached`** (mismo patrón que `Plan.ClassLimitReached`)
     y un mensaje en español como: «Has alcanzado el límite de {tope} espacios personales de tu plan Lenio {tier}. Mejora tu plan para crear más.».
   - Quita el código anterior `Workspace.PersonalLimitExceeded` (ya no se usa en ninguna parte del frontend).
2. Los espacios **institucionales no cuentan** para este tope y siguen con su propia regla de una prueba activa (`Workspace.InstitutionalTrialLimitExceeded`, sin cambios).
3. Si la persona **baja de plan** y ya tiene más espacios de los que permite, no se borra ni se bloquea nada que ya exista: solo no puede crear más hasta
   quedar por debajo del tope.
4. Pruebas:
   - Lite: el primero se crea, el segundo responde `Plan.PersonalWorkspaceLimitReached`.
   - Go: se crean 3; el cuarto responde el error.
   - Pro: se crean 7; el octavo responde el error.
   - Crear un institucional no cuenta ni se bloquea por el tope personal.
   - Quien bajó de plan con más espacios de los permitidos no pierde ninguno y no puede crear otro.
   - Ajusta las pruebas existentes que asumían «un solo espacio personal» para cualquier plan.
5. Actualiza `docs/RESUMEN_SISTEMA_Y_ENDPOINTS.md` (el error nuevo y la regla).

## Cómo reportar

Commits temáticos en la rama, sin push. En tu reporte: nombre exacto del error y su HTTP, si el conteo incluye archivados (y cómo coincide con `GET /workspaces`),
y el resultado de las pruebas por suite. No toques nada fuera de esto.
