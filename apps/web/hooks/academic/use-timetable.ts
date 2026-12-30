import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import type { MyTimetable, TimetableLesson, TimetableProposal } from "@/lib/academic/timetable"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"

const TIMETABLE = "/academic-structure/timetable"

/** El horario guardado de los cursos del año. Vacío si el colegio todavía no lo tiene. */
export function useTimetable(yearId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.timetable(workspaceId, yearId),
        queryFn: () => apiClient.get<TimetableLesson[]>(TIMETABLE, { workspaceId, params: { academicYearId: yearId } }),
        enabled: Boolean(workspaceId),
    })
}

/** La semana del docente que consulta, solo con sus clases. */
export function useMyTimetable(yearId: string | undefined) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.myTimetable(workspaceId, yearId),
        queryFn: () => apiClient.get<MyTimetable>(`${TIMETABLE}/mine`, { workspaceId, params: { academicYearId: yearId! } }),
        enabled: Boolean(workspaceId && yearId),
    })
}

/** Propone un horario sin cruces. No guarda nada. */
export function useProposeTimetable(yearId: string) {
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: () => apiClient.get<TimetableProposal>(`${TIMETABLE}/proposal`, { workspaceId, params: { academicYearId: yearId } }),
    })
}

/** El horario también se ve en la agenda y en la asistencia de cada clase. */
export function useSaveTimetable(yearId: string) {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (lessons: TimetableLesson[]) => apiClient.put<void>(TIMETABLE, { academicYearId: yearId, lessons }, { workspaceId }),
        onSuccess: () =>
            Promise.all(
                [queryKeys.timetable(workspaceId, yearId), queryKeys.classes.all(), ["agenda-events"]].map((queryKey) =>
                    queryClient.invalidateQueries({ queryKey })
                )
            ),
    })
}
