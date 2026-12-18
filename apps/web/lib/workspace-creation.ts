import { workspaceKindOf } from "./workspace-kind"
import type { Workspace } from "@/types/workspace"

/** Lo que el servidor da al crear un espacio institucional (ver `Workspace.CreateInstitutional`). */
export const INSTITUTIONAL_TRIAL_DAYS = 15
export const INSTITUTIONAL_TRIAL_SEATS = 5

export interface WorkspaceCreationOptions {
    personal: {
        allowed: boolean
        used: number
        /** `null` mientras el plan aún no se conoce. */
        max: number | null
    }
    institutional: { allowed: boolean }
}

/**
 * Qué espacios puede crear el usuario hoy: personales hasta el tope de su plan y una sola
 * prueba institucional activa a la vez. Si el plan aún no llegó, no se bloquea nada: el servidor decide.
 */
export function workspaceCreationOptions(workspaces: Workspace[], maxPersonalWorkspaces: number | undefined): WorkspaceCreationOptions {
    const used = workspaces.filter((w) => workspaceKindOf(w.type) === "personal").length
    const hasActiveTrial = workspaces.some(
        (w) =>
            workspaceKindOf(w.type) === "institutional" &&
            String(w.myRole ?? "").toLowerCase() === "owner" &&
            String(w.subscriptionStatus ?? "").toLowerCase() === "trialing",
    )
    return {
        personal: {
            allowed: maxPersonalWorkspaces === undefined || used < maxPersonalWorkspaces,
            used,
            max: maxPersonalWorkspaces ?? null,
        },
        institutional: { allowed: !hasActiveTrial },
    }
}
