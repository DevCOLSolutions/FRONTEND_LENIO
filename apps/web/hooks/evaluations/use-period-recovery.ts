import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import type { RecoveryRule } from "@/types/period-recovery"

/** La definitiva aparece en la planilla, la sábana anual, el consolidado, la lista de estudiantes y el historial. */
export const refreshGrades = (queryClient: QueryClient) =>
    Promise.all(
        ["class-gradebook-grid", "evaluation-scheme", "annual-gradebook", "period-consolidated", "student-final-grade-breakdown", "class-students", "grade-history"].map((key) =>
            queryClient.invalidateQueries({ queryKey: [key] })
        )
    )

const recoveryUrl = (classId: string, periodId: string, studentId: string) => `/classes/${classId}/periods/${periodId}/recoveries/${studentId}`

export function useSavePeriodRecovery(classId: string, periodId: string) {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: ({ studentId, ...recovery }: { studentId: string; score: number; date: string }) =>
            apiClient.put<{ finalGrade: number }>(recoveryUrl(classId, periodId, studentId), recovery, { workspaceId }),
        onSuccess: () => refreshGrades(queryClient),
    })
}

export function useRemovePeriodRecovery(classId: string, periodId: string) {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (studentId: string) => apiClient.delete<void>(recoveryUrl(classId, periodId, studentId), undefined, { workspaceId }),
        onSuccess: () => refreshGrades(queryClient),
    })
}

/** La regla del colegio. Solo la ve y la cambia quien organiza lo académico. */
export function useRecoveryRule() {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.recoveryRule(workspaceId),
        queryFn: () => apiClient.get<{ rule: RecoveryRule }>("/academic-structure/recovery-rule", { workspaceId }),
        enabled: Boolean(workspaceId),
    })
}

export function useSaveRecoveryRule() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (rule: RecoveryRule) => apiClient.put<void>("/academic-structure/recovery-rule", { rule }, { workspaceId }),
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: queryKeys.recoveryRule(workspaceId) }),
                queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid"] }),
            ]),
    })
}
