import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { apiClient } from "@/lib/api"
import type { SchoolShiftDto } from "@/lib/academic/school-shifts"
import { queryKeys } from "@/lib/query-keys"

/** Las jornadas del año lectivo. Vacío si el colegio todavía no las define. */
export function useSchoolShifts(yearId: string | undefined) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.schoolShifts(workspaceId, yearId),
        queryFn: () => apiClient.get<SchoolShiftDto[]>("/academic-structure/shifts", { workspaceId, params: { academicYearId: yearId! } }),
        enabled: Boolean(workspaceId && yearId),
    })
}

export function useSaveSchoolShifts(yearId: string) {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (shifts: SchoolShiftDto[]) =>
            apiClient.put<void>("/academic-structure/shifts", { academicYearId: yearId, shifts }, { workspaceId }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.schoolShifts(workspaceId, yearId) }),
    })
}

/** Las horas aparecen en el plan de estudios, los cursos y la carga de cada docente. */
export function useSetWeeklyHours(yearId: string) {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (subjects: { subjectId: string; weeklyHours: number | null }[]) =>
            apiClient.put<void>("/academic-structure/weekly-hours", { academicYearId: yearId, subjects }, { workspaceId }),
        onSuccess: () =>
            Promise.all(
                [["curriculum"], ["course-groups"], ["course-group-detail"], queryKeys.classes.all()].map((queryKey) =>
                    queryClient.invalidateQueries({ queryKey })
                )
            ),
    })
}
