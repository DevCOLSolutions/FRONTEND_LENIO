import { useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { normalizeWorkspaces } from "@/lib/normalize-workspaces"
import { useAuthStore } from "@/store/auth-store"
import type { UserMe } from "@/types/user"
import type { Workspace } from "@/types/workspace"
import type { PlanSummary } from "@/types/billing"

/** Respuesta de GET /auth/bootstrap: lo necesario para arrancar la app en una sola petición. */
interface BootstrapResponse {
    user: Omit<UserMe, "workspaces" | "plan" | "primaryWorkspaceId" | "lastActiveWorkspace">
    plan: PlanSummary
    workspaces: Workspace[]
    activeWorkspaceId?: string | null
    startupWorkspaceId?: string | null
}

/**
 * Usuario y espacios del arranque. Una sola petición (con ETag, el navegador recibe 304 si nada cambió)
 * y deja la lista de espacios lista en caché para el resto de la app.
 */
export function useMe() {
    const queryClient = useQueryClient()
    const isOnboarded = useAuthStore((s) => s.user?.isOnboarded)

    // Si ya sabemos en memoria que el usuario está pendiente de onboarding (false), no consultamos el arranque
    const isExplicitlyNotOnboarded = isOnboarded === false

    return useQuery({
        queryKey: queryKeys.auth.me(),
        queryFn: async (): Promise<UserMe> => {
            const data = await apiClient.get<BootstrapResponse>("/auth/bootstrap")
            const workspaces = normalizeWorkspaces(data.workspaces)
            queryClient.setQueryData(queryKeys.workspaces.all(), workspaces)
            return {
                ...data.user,
                plan: data.plan,
                workspaces,
                lastActiveWorkspace: data.activeWorkspaceId ?? undefined,
                primaryWorkspaceId: data.startupWorkspaceId ?? data.activeWorkspaceId ?? null,
            }
        },
        enabled: !isExplicitlyNotOnboarded,
        retry: false,
    })
}
