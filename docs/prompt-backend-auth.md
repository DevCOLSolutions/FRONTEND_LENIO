# Prompt para el backend: autenticación, seguridad de la cuenta y rendimiento

Copia todo lo que sigue a Gemini. El frontend ya tiene las pantallas de cuenta (Perfil, Seguridad y acceso, Dispositivos, Contraseñas, Correos asociados, Facturación); hoy varias dicen "Próximamente" porque falta esto.

---

## Contexto

Lenio es una plataforma .NET (`Lenio.Api`, `Lenio.Application`, `Lenio.Infrastructure`, `Lenio.Domain`) con PostgreSQL, Redis, ASP.NET Identity y JWT. El frontend es Next.js y habla con la API a través de `/api/v1` (un proxy de Next hacia `https://localhost:7140`). La sesión usa cookies HttpOnly más `Authorization: Bearer` (transporte dual).

Lo que ya existe en `AuthController` (`api/v1/auth`): `request-otp`, `verify-otp`, `login-password`, `complete-onboarding`, `refresh`, `logout`, `me`, y los correos vinculados (`emails`, `emails/request-link`, `emails/verify-link`, `emails/{id}/primary`, `DELETE emails/{id}`). `GET /auth/me` devuelve `UserProfileResponse(Id, PublicId, Email, FirstName, LastName, IsOnboarded, PlanTier)` y se cachea en Redis.

Hoy el frontend solo entra con código por correo. Quiero habilitar también la contraseña, con doble factor, y dejar listo el resto de la cuenta.

Reglas generales para todo lo que implementes:
- Código y mensajes de error en el estilo actual del proyecto (`Error.Validation`, `Error.Unauthorized`, códigos tipo `Auth.Algo`). Textos para el usuario en español.
- Cada endpoint nuevo con sus pruebas en `Lenio.Application.Tests` (y de integración si ya existen para Auth).
- Limitar intentos (rate limiting) y registrar en auditoría (`UserAuditLogs`) todo cambio de seguridad: contraseña, doble factor, correos, cierre de sesiones.
- No revelar si un correo existe o no en respuestas de recuperación o inicio de sesión.
- Al cambiar la contraseña o desactivar el doble factor, revocar los refresh tokens de las demás sesiones.

---

## 1. Rendimiento del arranque (lo más urgente)

Síntoma medido en el frontend: al cargar la app salen unas 13 peticiones a la vez, y aunque una sola tarda 30–60 ms, varias juntas se atienden **escalonadas, una cada ~45 ms** (8 peticiones simultáneas a `GET /auth/me` terminaron en 50, 100, 159, 203, 261, 274, 312 y 340 ms). Algunas llegan a 1–1,7 s. El proxy de Next solo agrega ~10 ms, la base de datos es local y Redis está activo, así que quiero descartar el backend.

Haz lo siguiente y repórtalo con números:
1. **Midiendo antes de cambiar:** agrega un middleware que ponga el header `Server-Timing` (tiempo total y, si es fácil, desglose: autenticación, `WorkspaceContextMiddleware`, handler, base de datos, Redis) en todas las respuestas, al menos en Development.
2. Ejecuta 8 y 16 peticiones simultáneas a `GET /api/v1/auth/me` y a `GET /api/v1/classes` **directo a Kestrel**, autenticadas (con un token válido), y dime si se atienden en paralelo o en fila. Hazlo en Debug y en Release.
3. Si hay serialización, busca la causa: uso de `.Result` o `.Wait()`, bloqueos (`lock`, `SemaphoreSlim`) en servicios singleton, una única conexión Redis creada por petición, `DbContext` compartido, logging síncrono, `IAuditChannel` que bloquea, validación del JWT que consulta la base de datos, etc.
4. Revisa y ajusta lo que corresponda: `AddDbContextPool`, tamaño del pool de Npgsql, `ConnectionMultiplexer` único y reutilizado, compresión de respuestas, HTTP/2 y nivel de logging en Development (EF Core con `LogTo` o SQL a consola enlentece mucho).
5. Revisa los endpoints más llamados al abrir la app (`auth/me`, `workspaces`, `workspaces/{id}`, `classes`, `academic-years`, `favorites`, `teams`, `document-templates`) y dime cuáles hacen más de una consulta a la base de datos o N+1.

## 2. Endpoint único de arranque

Crea `GET /api/v1/auth/bootstrap` (autenticado) que devuelva en **una sola respuesta** lo que hoy el frontend pide en tres:

```json
{
  "user": { "id": "...", "publicId": "...", "email": "...", "firstName": "...", "lastName": "...", "isOnboarded": true },
  "plan": { "tier": "Free", "status": "Active", "renewsAtUtc": null, "limits": { } },
  "workspaces": [ { "...igual que GET /workspaces...": "" } ],
  "activeWorkspaceId": "3x18tox8jqoo"
}
```

- `activeWorkspaceId`: el último espacio usado, salvo que el usuario tenga configurado uno de inicio (ver sección 7).
- Cacheado en Redis por usuario, e invalidado cuando cambie el perfil, el plan o la lista de espacios.
- Soportar `ETag` / `If-None-Match` para responder 304 cuando no cambió.
- Una sola consulta eficiente a la base de datos si no está en caché.
- No quites `GET /auth/me` ni `GET /workspaces`: el frontend migrará poco a poco.

## 3. Perfil

- `PUT /api/v1/auth/me` con `{ firstName, lastName }` (validaciones de longitud y caracteres). Invalida la caché del perfil y la de `bootstrap`.
- Dejar previsto el campo `avatarUrl` (opcional) aunque aún no se suba imagen.

## 4. Contraseña

Hoy `RequireDigit` y similares están desactivados y la longitud mínima es 6. Propón y aplica una política razonable (mínimo 10 caracteres, rechazar contraseñas muy comunes) y dime qué decidiste.

- `POST /auth/password` — **crear** contraseña para una cuenta que solo entraba por código. Requiere una verificación reciente por código al correo (re-autenticación, válida unos 10 minutos).
- `PUT /auth/password` — **cambiar**: `{ currentPassword, newPassword }`.
- `POST /auth/password/forgot` y `POST /auth/password/reset` — recuperar con un código enviado al correo. La respuesta de `forgot` es siempre la misma exista o no el correo.
- `GET /auth/security` — estado de seguridad para mostrar en pantalla:

```json
{ "hasPassword": true, "twoFactor": { "enabled": true, "methods": ["email", "totp"], "recoveryCodesRemaining": 8 }, "lastPasswordChangeUtc": "..." }
```

## 5. Inicio de sesión con contraseña y doble factor

Reglas de producto:
- **Entrar con código por correo** sigue en un solo paso, sin doble factor (el código ya demuestra posesión del correo).
- **Entrar con contraseña** exige un **segundo factor**: código por correo o aplicación autenticadora (TOTP). Si el usuario aún no tiene TOTP, se usa el código por correo.

Flujo:
1. `POST /auth/login-password` `{ email, password }`. Si la contraseña es correcta, **no** devuelve tokens. Responde 200 con:
```json
{ "requiresSecondFactor": true, "challengeId": "...", "methods": ["email", "totp"], "expiresInSeconds": 300 }
```
y, si el método por defecto es correo, envía el código.
2. `POST /auth/2fa/send` `{ challengeId, method: "email" }` — reenviar código (con límite).
3. `POST /auth/2fa/verify` `{ challengeId, method: "email" | "totp" | "recovery", code }` — si es correcto, responde igual que hoy `login-password` (tokens y `AuthResponse`).
4. Contraseña incorrecta: error genérico, con bloqueo temporal tras varios intentos fallidos (por cuenta y por IP).

Gestión del doble factor (requiere sesión y contraseña reciente):
- `POST /auth/2fa/totp/setup` → `{ secret, otpauthUri }`
- `POST /auth/2fa/totp/enable` `{ code }` → activa y devuelve **códigos de recuperación** (una sola vez, guardados con hash).
- `POST /auth/2fa/recovery-codes/regenerate`
- `DELETE /auth/2fa/totp` `{ password, code }` — desactiva.

## 6. Dispositivos y sesiones

Ya existen refresh tokens y datos de sesión (migración `AddUserAuditLogsAndSessionInfo`). Expón:
- `GET /auth/sessions` → lista de sesiones activas:
```json
[ { "id": "...", "device": "Chrome en Windows", "browser": "Chrome", "os": "Windows", "ipApprox": "190.x.x.x", "city": null, "createdAtUtc": "...", "lastActiveUtc": "...", "isCurrent": true } ]
```
- `DELETE /auth/sessions/{id}` — cierra esa sesión (revoca su refresh token).
- `DELETE /auth/sessions` — cierra todas **menos la actual**.
No devolver IP completa si no es necesario.

## 7. Preferencias de inicio

El usuario puede elegir qué espacio se abre al iniciar sesión (hoy solo se guarda en el navegador).
- `GET/PUT /auth/preferences` con `{ startupWorkspaceId: string | null }` (`null` = el último que usó). Validar que el usuario sea miembro de ese espacio. Que `bootstrap` y el inicio de sesión lo respeten.

## 8. Plan y facturación (solo la base)

`PlanTier` ya existe y hay migraciones de suscripción (`AddSubscriptionPlansAndSchoolTrial`). Necesito:
- En `bootstrap` y `GET /auth/me`: `plan { tier, status, renewsAtUtc, trialEndsAtUtc, limits }`.
- `GET /billing/subscription` — plan actual, estado y próxima renovación.
- `GET /billing/plans` — planes disponibles con sus límites (para el botón "Mejorar").
- `GET /billing/invoices` — lista de facturas (puede devolver vacío por ahora).
- Aún no hace falta el cobro real: dime qué proveedor de pagos recomiendas y qué falta para integrarlo.

---

## Cómo quiero el reporte

Al terminar, dame:
1. Resultados de la sección 1 con números antes y después, y la causa real si la encontraste.
2. Lista de endpoints creados o cambiados, con método, ruta, cuerpo y respuesta de ejemplo.
3. Códigos de error nuevos (por ejemplo `Auth.TwoFactorRequired`, `Auth.InvalidTwoFactorCode`, `Auth.PasswordTooWeak`) y qué status HTTP devuelve cada uno.
4. Pruebas agregadas y el resultado de `Lenio.Application.Tests`.
5. Si debo reiniciar `Lenio.Api` o aplicar migraciones, dime el comando exacto.
6. Cualquier decisión que tomaste por tu cuenta (política de contraseñas, tiempos de expiración, límites de intentos).
