import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { BulkRecordGradesRequest } from "@/types/gradebook"
import { useParams } from "next/navigation"

export function useBulkRecordGrades(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveClassId = classId || routeParams?.claseId

    return useMutation({
        mutationFn: async (payload: BulkRecordGradesRequest) => {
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

            const endpoint = ENDPOINTS.evaluationSchemes.bulkRecordGrades(payload.schemeId)
            const body = {
                grades: payload.grades,
            }
            const response = await apiClient.post<any>(endpoint, body, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.data || response
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["annual-gradebook", effectiveClassId] })
        },
    })
}
