import { useMutation, useQueryClient } from "@tanstack/react-query"
import { refreshGrades } from "@/hooks/evaluations/use-period-recovery"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { apiClient, ENDPOINTS } from "@/lib/api"
import type { BulkRecordGradesRequest } from "@/types/gradebook"

/**
 * Guarda las notas de la planilla. No las muestra como guardadas antes de tiempo: termina cuando el servidor respondió
 * y la planilla volvió a leerlas; si falla, quien la usa conserva lo escrito y avisa.
 */
export function useBulkRecordGrades() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: ({ schemeId, grades, reason }: BulkRecordGradesRequest) =>
            reason
                ? apiClient.post<unknown>(ENDPOINTS.evaluationSchemes.correctGrades(schemeId), { grades, reason }, { workspaceId })
                : apiClient.post<unknown>(ENDPOINTS.evaluationSchemes.bulkRecordGrades(schemeId), { grades }, { workspaceId }),
        onSuccess: () => refreshGrades(queryClient),
    })
}
