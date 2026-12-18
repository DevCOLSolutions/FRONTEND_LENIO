/**
 * Invitación que la persona abrió antes de iniciar sesión. Se guarda solo mientras dura la pestaña
 * para volver al modal después de entrar, y se borra al aceptar, al descartar o al cerrar la pestaña.
 */
const STORAGE_KEY = "lenio:pending-invitation"

export function getPendingInvitation(): string | null {
    if (typeof window === "undefined") return null
    try {
        return window.sessionStorage.getItem(STORAGE_KEY)
    } catch {
        return null
    }
}

export function setPendingInvitation(token: string): void {
    if (typeof window === "undefined") return
    try {
        window.sessionStorage.setItem(STORAGE_KEY, token)
    } catch {
        // Sin almacenamiento disponible: la persona vuelve a abrir el enlace del correo.
    }
}

export function clearPendingInvitation(): void {
    if (typeof window === "undefined") return
    try {
        window.sessionStorage.removeItem(STORAGE_KEY)
    } catch {
        // Nada que limpiar.
    }
}

/** Ruta del modal de invitación; es la misma que trae el enlace del correo. */
export function invitationPath(token: string): string {
    return `/invitations/${encodeURIComponent(token)}/accept`
}
