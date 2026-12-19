# Prompt para el backend: nuevo diseño de los correos de Lenio

Contexto: el diseño de los tres correos ya está hecho en el frontend (plantillas HTML con marcadores `{{así}}` y las imágenes). Al backend solo le toca **usar las plantillas** en lugar del HTML que hoy está escrito dentro de `ResendEmailSender.cs`. No cambia ninguna regla de negocio ni ninguna firma pública de `IEmailSender`.

## Qué hay que hacer

1. Copiar al backend las tres plantillas desde `frontend/docs/correos/` a `src/Lenio.Infrastructure/Email/Templates/` y marcarlas como `EmbeddedResource` en el `.csproj` de Infrastructure:
   - `codigo-de-verificacion.template.html`
   - `invitacion-a-espacio.template.html`
   - `archivo-compartido.template.html`
2. Crear un renderizador pequeño (`EmailTemplateRenderer`) que lea la plantilla embebida y reemplace cada `{{marcador}}`. **Todo valor de texto se escapa con `WebUtility.HtmlEncode`**, salvo las URL, que se escapan igual pero como atributo (el `href` ya viene entre comillas). Un marcador sin valor es un error en pruebas, no un texto vacío silencioso.
3. Reemplazar `GetOtpEmailHtml`, `GetInvitationEmailHtml` y el HTML del correo de compartir en `ResendEmailSender.cs` por llamadas al renderizador. Borrar el HTML viejo.

## Marcadores de cada plantilla

Comunes a las tres:

| Marcador | Valor |
| --- | --- |
| `{{assetsBaseUrl}}` | `FrontendOptions.BaseUrl` sin la barra final (hoy `https://app.uselenio.com`). Las imágenes se sirven desde `{{assetsBaseUrl}}/email/…` |
| `{{year}}` | Año actual (UTC) |

Código de verificación: `{{code}}`, `{{expiryMinutes}}` (el mismo número que ya valida el servidor; hoy 10, leerlo de la configuración y no quemarlo).

Invitación: `{{inviterName}}`, `{{inviterRole}}`, `{{workspaceName}}`, `{{workspaceType}}`, `{{roleOffered}}`, `{{invitationUrl}}`, `{{expiryHours}}` (la vigencia real de la invitación, hoy 24, leerla de donde ya se define) y `{{illustrationFile}}`: `wpersonal.png` si el espacio es personal, `winstitucional.png` si es institucional.

Archivo compartido: `{{sharedByName}}`, `{{nodeName}}`, `{{shareUrl}}` y `{{itemKind}}` (`un archivo` o `una carpeta`, según `isFolder`).

## Asuntos de los correos

Se mantienen los actuales (`{code} es tu código de verificación de Lenio`, `{inviter} te ha invitado a unirte a {workspace} en Lenio`, `{sharedBy} compartió "{node}" contigo en Lenio`). Si `Resend` lo permite, enviar también `text` (versión en texto plano) con el mismo contenido esencial: código, enlace y vigencia.

## Qué hay que probar

- Cada plantilla renderizada no deja ningún `{{` sin reemplazar.
- Un nombre con `<script>` o comillas sale escapado en el HTML.
- La URL de imágenes usa `FrontendOptions.BaseUrl`.
- Espacio personal usa `wpersonal.png`; institucional, `winstitucional.png`.

## Lo que NO se toca

Las firmas de `IEmailSender`, los comandos que lo llaman, el modo de desarrollo sin `ApiKey` (que imprime en consola) ni el manejo de errores de Resend.

## Después de publicar

Las imágenes viven en el frontend (`apps/web/public/email/`), así que **el frontend debe publicarse en Vercel antes o a la vez** que el backend; si no, los correos nuevos saldrían sin imagen.
