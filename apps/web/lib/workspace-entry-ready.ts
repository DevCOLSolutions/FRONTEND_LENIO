/** Lo que se está pidiendo al servidor al entrar a un espacio. Cada campo dice si esa parte todavía no llegó. */
export interface WorkspaceEntryState {
    /** El perfil de la persona (para saludarla por su nombre) todavía no llegó. */
    userPending: boolean
    workspacePending: boolean
    yearsLoading: boolean
    periodsLoading: boolean
    /** Si hay un año escolar que mostrar, sus clases (barra lateral) también se esperan. */
    hasYear: boolean
    yearClassesPending: boolean
    homeClassesPending: boolean
    documentsPending: boolean
}

/**
 * El espacio se abre cuando todo lo que se ve de entrada ya llegó (perfil, espacio, años, clases y documentos de la portada).
 * Una petición que falló cuenta como terminada: no se deja a la persona esperando una respuesta que no va a llegar.
 */
export function isWorkspaceEntryReady(state: WorkspaceEntryState): boolean {
    return (
        !state.userPending &&
        !state.workspacePending &&
        !state.yearsLoading &&
        !state.periodsLoading &&
        !(state.hasYear && state.yearClassesPending) &&
        !state.homeClassesPending &&
        !state.documentsPending
    )
}
