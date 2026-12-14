import { useQuery, useQueries } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { ClassAttendanceSessionResponse, ClassPeriodCycleCalendarResponse } from "@/types/schedule-cycles"

/** Calendario completo (todas las clases y su asistencia) de cada periodo de la clase, para la lista de asistencia. */
export function useClassAttendanceOverview(classId: string | undefined, periodIds: string[], enabled: boolean) {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId ?? urlMatch?.[1]

    const results = useQueries({
        queries: periodIds.map((periodId) => ({
            // Misma clave que el calendario del periodo: se invalida junto con él al tomar asistencia o cambiar el horario
            queryKey: ["class-cycle-calendar", classId, periodId, workspaceId],
            queryFn: () =>
                apiClient.get<ClassPeriodCycleCalendarResponse>(ENDPOINTS.classes.periodCycleCalendar(classId as string, periodId), {
                    workspaceId,
                }),
            enabled: enabled && Boolean(classId),
        })),
    })

    // Todas las sesiones tomadas (cada franja del día tiene la suya; el calendario del periodo solo trae una por día)
    const sessionsQuery = useQuery({
        queryKey: ["class-attendance-sessions", classId, workspaceId],
        queryFn: () => apiClient.get<ClassAttendanceSessionResponse[]>(ENDPOINTS.classes.attendance(classId as string), { workspaceId }),
        enabled: enabled && Boolean(classId),
    })

    return {
        sessions: sessionsQuery.data ?? [],
        calendars: results.map((r) => r.data).filter((c): c is ClassPeriodCycleCalendarResponse => Boolean(c)),
        isLoading: results.some((r) => r.isLoading) || sessionsQuery.isLoading,
    }
}
