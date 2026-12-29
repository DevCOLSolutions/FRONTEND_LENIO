import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import type { AreaCriterion, AreaEvaluation } from "@/types/area-evaluation"

const URL = "/area-evaluations"

/** Cómo evalúa cada área del colegio en un año. */
export function useAreaEvaluations(academicYearId: string | undefined) {
    const workspaceId = useActiveWorkspaceId()
    const isInstitutional = useIsInstitutionalWorkspace()
    return useQuery({
        queryKey: queryKeys.areaEvaluations(workspaceId, academicYearId),
        queryFn: () => apiClient.get<AreaEvaluation[]>(URL, { workspaceId, params: { academicYearId } }),
        enabled: Boolean(workspaceId && academicYearId) && isInstitutional,
    })
}

interface SetAreaEvaluation {
    areaId: string
    academicYearId: string
    teachersCanAdjust: boolean
    criteria: AreaCriterion[]
}

export function useSetAreaEvaluation() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: ({ areaId, ...body }: SetAreaEvaluation) =>
            apiClient.put<{ updated: number; kept: number }>(`${URL}/${areaId}`, body, { workspaceId }),
        // También cambian las planillas de sus clases.
        onSuccess: () => queryClient.invalidateQueries(),
    })
}

export function useRemoveAreaEvaluation() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: ({ areaId, academicYearId }: { areaId: string; academicYearId: string }) =>
            apiClient.delete<void>(`${URL}/${areaId}`, { workspaceId, params: { academicYearId } }),
        onSuccess: () => queryClient.invalidateQueries(),
    })
}

export function useSetAreaLeader() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: ({ areaId, userId }: { areaId: string; userId: string | null }) =>
            apiClient.put<void>(`${URL}/${areaId}/leader`, { userId }, { workspaceId }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.areaEvaluations(workspaceId) }),
    })
}
