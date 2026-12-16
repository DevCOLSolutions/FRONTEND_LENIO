import { Workspace } from "./workspace"
import { PlanSummary } from "./billing"

/**
 * Perfil de usuario devuelto por GET /api/v1/auth/me
 */
export interface UserMe {
    id?: string
    publicId: string
    email: string
    firstName: string
    lastName: string
    name?: string
    role?: string
    isOnboarded: boolean
    primaryWorkspaceId?: string | null
    createdAtUtc?: string
    workspaces?: Workspace[]
    lastActiveWorkspace?: string
    avatarUrl?: string | null
    /** Proveedores externos con los que la cuenta puede entrar (por ejemplo "google"). */
    linkedProviders?: string[]
    plan?: PlanSummary | null
}

/**
 * Alias de compatibilidad
 */
export type Me = UserMe