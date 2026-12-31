import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { apiClient } from "@/lib/api"
import type { CourseReportCards } from "@/lib/builderTemplate/report-card/course-report-cards"
import { queryKeys } from "@/lib/query-keys"

/** Los boletines de un curso en un periodo, con lo que falta para completarlos. */
export function useCourseReportCards(courseId: string | undefined, period: number | undefined) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.courseReportCards(workspaceId, courseId, period),
        queryFn: () => apiClient.get<CourseReportCards>(`/report-cards/courses/${courseId}`, { workspaceId, params: { period } }),
        enabled: Boolean(workspaceId && courseId && period),
        // Los docentes cierran y corrigen notas mientras tanto: siempre pedimos lo último.
        staleTime: 0,
    })
}

/** Guarda los boletines oficiales del curso como están hoy. Devuelve cuántos generó. */
export function useIssueReportCards(courseId: string, period: number) {
    const workspaceId = useActiveWorkspaceId()
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (body: { designId: string; everyone: boolean }) =>
            apiClient.post<number>(`/report-cards/courses/${courseId}/issued`, { period, ...body }, { workspaceId }),
        // También si falla: suele ser porque alguien reabrió un periodo o ya los generó.
        onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.courseReportCards(workspaceId, courseId, period) }),
    })
}
