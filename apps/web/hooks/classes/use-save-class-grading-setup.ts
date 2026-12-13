import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { ClassGradingSetupDto } from "@/types/classes"

import { useParams } from "next/navigation"

export interface SaveClassGradingSetupParams {
    classId: string
    setup: ClassGradingSetupDto
    workspaceId?: string
}

export function useSaveClassGradingSetup() {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    return useMutation({
        mutationFn: async ({ classId, setup, workspaceId: explicitWsId }: SaveClassGradingSetupParams) => {
            const currentActive = useWorkspaceStore.getState().active
            const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^\/]+)/) : null
            const urlWsId = urlMatch ? urlMatch[1] : undefined

            const effectiveWorkspaceId =
                (explicitWsId && explicitWsId.trim() !== "" ? explicitWsId : undefined) ??
                routeParams?.nanoId ??
                currentActive?.publicId ??
                currentActive?.nanoId ??
                currentActive?.id ??
                activeWorkspace?.publicId ??
                activeWorkspace?.nanoId ??
                urlWsId

            const endpoint = ENDPOINTS.classes.gradingSetup(classId)
            const headers: Record<string, string> = {}
            if (effectiveWorkspaceId) {
                headers["X-Workspace-Id"] = effectiveWorkspaceId
            }

            const response = await apiClient.put<any>(endpoint, setup, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response
        },
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["classes"] })
            queryClient.invalidateQueries({ queryKey: ["class", variables.classId] })
            queryClient.invalidateQueries({ queryKey: ["class-grading-setup", variables.classId] })
        },
    })
}
