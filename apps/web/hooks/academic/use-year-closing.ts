import { useQuery } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import type { CourseYearGrades } from "@/lib/academic/year-closing"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"

/** Las definitivas del año de un curso, con lo que falta para completarlas. */
export function useCourseYearGrades(courseId: string | undefined) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.courseYearGrades(workspaceId, courseId),
        queryFn: () => apiClient.get<CourseYearGrades>(`/year-closing/courses/${courseId}`, { workspaceId }),
        enabled: Boolean(workspaceId && courseId),
        // Los docentes cierran periodos y registran recuperaciones mientras tanto.
        staleTime: 0,
    })
}
