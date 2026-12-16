# Plan: ingreso con Google

Hoy no existe nada de Google en el backend ni en el frontend (el botón está desactivado). Este plan deja el ingreso funcionando de punta a punta, en tres partes: lo que haces tú en Google Cloud, lo que hace el backend (prompt para Gemini en la parte 3) y lo que hago yo en el frontend.

## Cómo va a funcionar (decisión de diseño)

Flujo **popup con código de autorización**, con el botón de Google diseñado por nosotros (igual a los demás):

1. La persona pulsa "Google". El frontend abre el popup de Google con la librería oficial (Google Identity Services, `initCodeClient`, `ux_mode: "popup"`).
2. Google devuelve un **código de un solo uso** al frontend.
3. El frontend lo manda a `POST /api/v1/auth/google`.
4. El backend cambia el código por un `id_token` usando el **secreto del cliente** (que nunca sale del backend), valida el token y busca o crea la cuenta.
5. El backend responde igual que `verify-otp` (`AuthResponse` + cookies HttpOnly). Después todo sigue igual: onboarding si es nueva, o su espacio de inicio.

Por qué este y no otro: no hay redirecciones que rompan el proxy de Next ni las cookies, el botón se ve como los demás y el secreto no pasa por el navegador. Entrar con Google **no pide segundo factor**: Google ya verificó a la persona (igual que el código por correo).

## Parte 1 — Lo que haces tú en Google Cloud (≈15 min)

1. Entra a <https://console.cloud.google.com> con la cuenta de CETI Team y crea un proyecto: **Lenio**.
2. **APIs y servicios → Pantalla de consentimiento de OAuth**:
   - Tipo de usuario: **Externo**.
   - Nombre de la app: Lenio. Correo de soporte y de contacto: el de CETI Team.
   - Logo: el de Lenio (opcional por ahora).
   - Dominio autorizado: el de producción (cuando lo tengas) y enlaces a términos y privacidad (`https://policies.ceti.team/terms` y `/privacy`).
   - Permisos (scopes): solo `openid`, `email` y `profile`. Con eso **no** hay que pasar por la verificación larga de Google.
   - Mientras la app esté en **Prueba**, solo entran los correos que agregues como **usuarios de prueba** (agrega el tuyo y los del equipo). Para abrirla al público, pulsa **Publicar aplicación** (con solo esos tres permisos suele aprobarse sin revisión).
3. **Credenciales → Crear credenciales → ID de cliente de OAuth**:
   - Tipo: **Aplicación web**. Nombre: `Lenio Web`.
   - **Orígenes de JavaScript autorizados**: `http://localhost:3000` (y el dominio de producción cuando exista, por ejemplo `https://app.uselenio.com`).
   - **URI de redireccionamiento autorizados**: déjalo vacío (el popup usa `postmessage`).
4. Copia el **ID de cliente** y el **secreto de cliente**. Pásame solo el ID de cliente (no es secreto). **El secreto no lo pegues en el chat ni en el repositorio.**

Dónde van los valores:

| Valor | Dónde | Variable |
|---|---|---|
| ID de cliente | Frontend `.env.local` | `NEXT_PUBLIC_GOOGLE_CLIENT_ID` |
| ID de cliente | Backend | `Google:ClientId` |
| Secreto de cliente | Backend, solo en *user-secrets* o variable de entorno | `Google:ClientSecret` |

Para el secreto en desarrollo, en la carpeta de `Lenio.Api`:

```powershell
dotnet user-secrets set "Google:ClientSecret" "EL_SECRETO"
dotnet user-secrets set "Google:ClientId" "EL_ID.apps.googleusercontent.com"
```

## Parte 2 — Frontend (lo hago yo cuando el backend responda)

- Cargar el script oficial `https://accounts.google.com/gsi/client` solo en `/auth`.
- Botón "Google" habilitado en [login-form.tsx](../apps/web/components/auth/login-form.tsx), con estado de carga y mensaje si cierran el popup o no tienen permiso.
- Hook `useGoogleLogin` → `POST /auth/google` con `{ code }`; al responder, usa el mismo `completeLogin` y redirección que el código por correo.
- Errores claros: correo de Google sin verificar, cuenta no permitida mientras la app está en Prueba, popup bloqueado.
- Excluir `/auth/google` de la renovación silenciosa de sesión (como `verify-otp`).
- Modal de cuenta → **Correos asociados**: mostrar "Ingresas también con Google" si la cuenta tiene Google vinculado, con opción de desvincular (solo si queda otro método de ingreso).
- Quitar `disabled` y "Próximamente" del botón de Google; los de Microsoft, ChatGPT y Claude siguen igual.

## Parte 3 — Prompt para Gemini (backend)

Copia desde aquí.

---

### Contexto

Lenio es una plataforma .NET (`Lenio.Api`, `Lenio.Application`, `Lenio.Infrastructure`, `Lenio.Domain`) con PostgreSQL, Redis, ASP.NET Identity y JWT + refresh tokens (cookies HttpOnly). Hoy se entra con código por correo (`request-otp` / `verify-otp`, que crea la cuenta si el correo es nuevo) y con contraseña + segundo factor. Hay una entidad `UserEmail` (correos vinculados a un usuario, con uno primario). No existe nada de Google todavía. Quiero **ingreso y registro con Google**.

### Flujo

El frontend abre el popup de Google Identity Services (`initCodeClient`, `ux_mode: "popup"`, scopes `openid email profile`) y recibe un **código de autorización**. Lo envía al backend. El backend debe cambiar el código por un `id_token` con el secreto del cliente.

### Endpoint

`POST /api/v1/auth/google` (anónimo) con cuerpo:

```json
{ "code": "4/0A..." }
```

Respuesta: la misma `AuthResponse` que devuelve `verify-otp`, con las cookies HttpOnly de sesión. Si la cuenta es nueva: `isOnboarded = false`, igual que con el código por correo.

### Qué debe hacer

1. **Intercambiar el código** con Google usando la librería oficial `Google.Apis.Auth` (`GoogleAuthorizationCodeFlow` o equivalente), con `redirect_uri` tomado de la clave `Google:RedirectUri` (por defecto `"postmessage"`, que es lo que usa el popup; en este proyecto el cliente de Google también tiene registrado `http://localhost:3000/api/auth/callback/google`, que por ahora no se usa), `Google:ClientId` y `Google:ClientSecret`. Sin código válido: error 401 `Auth.GoogleInvalidCode`.
2. **Validar el `id_token`** (`GoogleJsonWebSignature.ValidateAsync`): firma, `aud` igual a `Google:ClientId`, `iss`, y expiración. **No validar `nonce`**: en este flujo el código se canjea en el servidor con el secreto del cliente, y el popup de Google no permite fijar un `nonce`. Si algo falla: 401 `Auth.GoogleInvalidToken`.
3. **Exigir `email_verified = true`**. Si no: 401 `Auth.GoogleEmailNotVerified`. Nunca confiar en un correo sin verificar.
4. **Buscar la cuenta**, en este orden:
   a. Un usuario que ya tenga vinculado el `sub` de Google (usar `AspNetUserLogins` con proveedor `"Google"` y clave = `sub`). Si existe, es esa cuenta aunque el correo haya cambiado.
   b. Un usuario cuyo correo primario o algún `UserEmail` coincida con el del token. Si existe, **vincular** el `sub` de Google a esa cuenta (`AddLoginAsync`) y entrar. Esto es seguro porque Google verificó el correo.
   c. Si no existe: **crear la cuenta** igual que `verify-otp` cuando el correo es nuevo (usuario maestro, correo primario, `IsOnboarded = false`, nombre y apellido tomados de `given_name` y `family_name` si vienen), y vincular el `sub`.
5. **No pedir segundo factor** (Google ya autenticó a la persona), pero sí: emitir tokens, registrar la sesión (dispositivo, IP aproximada) como en los demás ingresos y dejar entrada en `UserAuditLogs` (`Auth.GoogleLogin`, indicando si la cuenta se creó o se vinculó).
6. **Cuentas bloqueadas o desactivadas**: respetar las mismas reglas que `verify-otp`.
7. **Rate limiting** por IP en este endpoint, y mensajes de error genéricos (sin revelar si el correo existe).
8. No guardar el `access_token` de Google ni el `refresh_token`: solo necesitamos identificar a la persona.

### Extras

- `GET /api/v1/auth/security` y `GET /api/v1/auth/me`: agregar `linkedProviders: ["google"]` (lista de proveedores externos vinculados).
- `DELETE /api/v1/auth/providers/google`: desvincular Google. Rechazar con 400 `Auth.LastLoginMethod` si no quedaría ningún otro método de ingreso. Como el código por correo siempre existe, normalmente se permite.
- Configuración: `Google:ClientId` y `Google:ClientSecret` desde configuración/user-secrets, nunca en el repositorio. Si faltan, el endpoint responde 503 `Auth.GoogleNotConfigured` y el resto de la API sigue funcionando.
- CORS: el origen `http://localhost:3000` ya está permitido; no hace falta cambiar nada si todo pasa por el proxy de Next.

### Pruebas

- Pruebas unitarias del caso de uso con el validador de Google simulado: cuenta nueva, cuenta existente por correo (vincula), cuenta ya vinculada por `sub`, `email_verified = false`, `aud` incorrecto.
- Prueba de que desvincular la última forma de ingreso se rechaza.

### Reporte

Al terminar dime: ruta y cuerpos de ejemplo, códigos de error nuevos con su HTTP, si hubo migración (comando exacto), qué reiniciar, y las claves de configuración que necesito rellenar.

---

## Orden de trabajo

1. **Tú**: Parte 1 (Google Cloud) y pasarme el ID de cliente.
2. **Tú**: pegar la Parte 3 a Gemini; el secreto lo guardas tú en user-secrets.
3. **Yo**: Parte 2 (frontend) en cuanto Gemini reporte.
4. **Juntos**: probar con tu cuenta (en modo Prueba tu correo debe estar en la lista de usuarios de prueba) y con un correo nuevo para ver el onboarding.

## Qué queda para después

- Publicar la app de Google y registrar el dominio de producción (orígenes autorizados) cuando salga a producción.
- Microsoft, ChatGPT y Claude: mismo patrón (`/auth/{proveedor}`), uno por vez, según lo que ofrezcan.
