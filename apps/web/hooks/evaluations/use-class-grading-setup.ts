import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { ClassGradingSetup, UpdateGradingSetupRequest } from "@/types/gradebook"
import { useParams } from "next/navigation"

export function useClassGradingSetup(classId?: string) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useQuery({
        queryKey: ["class-grading-setup", effectiveClassId],
        queryFn: async () => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")

            const currentActive = useWorkspaceStore.getState().active
            const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^\/]+)/) : null
            const urlWsId = urlMatch ? urlMatch[1] : undefined

            const effectiveWorkspaceId =
                routeParams?.nanoId ??
                currentActive?.publicId ??
                currentActive?.nanoId ??
                currentActive?.id ??
                activeWorkspace?.publicId ??
                activeWorkspace?.nanoId ??
                urlWsId

            const headers: Record<string, string> = {}
            if (effectiveWorkspaceId) {
                headers["X-Workspace-Id"] = effectiveWorkspaceId
            }

            const endpoint = ENDPOINTS.classes.gradingSetup(effectiveClassId)
            const response = await apiClient.get<any>(endpoint, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            const setup: ClassGradingSetup = response?.data || response
            return setup
        },
        enabled: Boolean(effectiveClassId),
    })
}

export function useUpdateClassGradingSetup(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async (payload: UpdateGradingSetupRequest) => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")

            const currentActive = useWorkspaceStore.getState().active
            const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^\/]+)/) : null
            const urlWsId = urlMatch ? urlMatch[1] : undefined

            const effectiveWorkspaceId =
                routeParams?.nanoId ??
                currentActive?.publicId ??
                currentActive?.nanoId ??
                currentActive?.id ??
                activeWorkspace?.publicId ??
                activeWorkspace?.nanoId ??
                urlWsId

            const headers: Record<string, string> = {}
            if (effectiveWorkspaceId) {
                headers["X-Workspace-Id"] = effectiveWorkspaceId
            }

            const endpoint = ENDPOINTS.classes.gradingSetup(effectiveClassId)
            const response = await apiClient.put<any>(endpoint, payload, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-grading-setup", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook", effectiveClassId] })
        },
    })
}
