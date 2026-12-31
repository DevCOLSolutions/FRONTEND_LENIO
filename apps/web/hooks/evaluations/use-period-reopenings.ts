import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useSchoolPermission } from "@/hooks/academic/use-positions"
import { refreshPeriods } from "@/hooks/evaluations/use-academic-period-actions"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { apiClient } from "@/lib/api"
import type { PeriodEvent, ReopeningRequest } from "@/types/period-history"

/**
 * Qué puede hacer la persona con un periodo cerrado. En un colegio lo reabre rectoría o coordinación, con motivo, y el
 * docente lo pide. En un espacio personal, el docente lo reabre sin más.
 */
export type ReopeningWay = "reopen" | "reopen-with-reason" | "request"

export function useReopeningWay(canEditClass: boolean): ReopeningWay | null {
    const isInstitutional = useIsInstitutionalWorkspace()
    const canCorrect = useSchoolPermission("CorrectGrades")
    if (isInstitutional && canCorrect) return "reopen-with-reason"
    if (!canEditClass) return null
    return isInstitutional ? "request" : "reopen"
}

/** Cierres, solicitudes y reaperturas de los periodos de una clase, del más reciente al más antiguo. */
export function usePeriodHistory(classId: string) {
    const workspaceId = useActiveWorkspaceId()
    const isInstitutional = useIsInstitutionalWorkspace()
    return useQuery({
        queryKey: ["period-history", workspaceId, classId],
        queryFn: () => apiClient.get<PeriodEvent[]>(`/classes/${classId}/period-history`, { workspaceId }),
        enabled: Boolean(workspaceId) && isInstitutional,
    })
}

/** Lo que los docentes pidieron reabrir. Solo lo ve quien puede responder. */
export function useReopeningRequests() {
    const workspaceId = useActiveWorkspaceId()
    const isInstitutional = useIsInstitutionalWorkspace()
    const canCorrect = useSchoolPermission("CorrectGrades")
    return useQuery({
        queryKey: ["reopening-requests", workspaceId],
        queryFn: () => apiClient.get<ReopeningRequest[]>("/classes/reopening-requests", { workspaceId }),
        enabled: Boolean(workspaceId) && isInstitutional && canCorrect,
    })
}

interface PeriodReason {
    classId: string
    periodId: string
    reason: string
}

function usePeriodReason(action: string) {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: ({ classId, periodId, reason }: PeriodReason) =>
            apiClient.post<void>(`/classes/${classId}/periods/${periodId}/${action}`, { reason }, { workspaceId }),
        onSettled: () => refreshPeriods(queryClient),
    })
}

export const useRequestReopening = () => usePeriodReason("reopening-request")
export const useDeclineReopening = () => usePeriodReason("reopening-request/decline")
