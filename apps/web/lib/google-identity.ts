/**
 * Ingreso con Google (Google Identity Services, flujo de popup con código de autorización).
 * El código se manda al backend, que lo canjea con el secreto del cliente.
 */

interface CodeResponse {
    code?: string
    error?: string
}

interface CodeClient {
    requestCode: () => void
}

interface GoogleOAuth2 {
    initCodeClient: (config: {
        client_id: string
        scope: string
        ux_mode: "popup"
        callback: (response: CodeResponse) => void
        error_callback: (error: { type?: string }) => void
    }) => CodeClient
}

declare global {
    interface Window {
        google?: { accounts: { oauth2: GoogleOAuth2 } }
    }
}

export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? ""

const SCRIPT_SRC = "https://accounts.google.com/gsi/client"
let scriptPromise: Promise<void> | null = null

/** Carga el script oficial de Google una sola vez. */
export function loadGoogleScript(): Promise<void> {
    if (typeof window === "undefined") return Promise.reject(new Error("Sin navegador"))
    if (window.google?.accounts?.oauth2) return Promise.resolve()
    if (scriptPromise) return scriptPromise

    scriptPromise = new Promise<void>((resolve, reject) => {
        const script = document.createElement("script")
        script.src = SCRIPT_SRC
        script.async = true
        script.onload = () => resolve()
        script.onerror = () => {
            scriptPromise = null
            reject(new Error("No pudimos cargar Google. Revisa tu conexión."))
        }
        document.head.appendChild(script)
    })
    return scriptPromise
}

/** Abre el popup de Google y devuelve el código de autorización. */
export async function requestGoogleCode(): Promise<string> {
    await loadGoogleScript()
    const oauth2 = window.google?.accounts.oauth2
    if (!oauth2) throw new Error("Google no está disponible.")

    return new Promise<string>((resolve, reject) => {
        const client = oauth2.initCodeClient({
            client_id: GOOGLE_CLIENT_ID,
            scope: "openid email profile",
            ux_mode: "popup",
            callback: (response) => {
                if (response.code) resolve(response.code)
                else reject(new Error("Google no devolvió el acceso."))
            },
            error_callback: (error) => {
                reject(new Error(error.type === "popup_closed" ? "popup_closed" : "No pudimos abrir Google. Revisa que tu navegador permita ventanas emergentes."))
            },
        })
        client.requestCode()
    })
}
