import { useCallback } from "react"
import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { ClassAttendanceSessionResponse, ClassAttendanceWeekResponse } from "@/types/schedule-cycles"

function useWorkspaceIdForRequests() {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    return routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId ?? urlMatch?.[1]
}

/** Una semana (lunes a domingo) de horario y asistencia de la clase; `date` es cualquier fecha de esa semana. */
export function useClassAttendanceWeek(classId: string | undefined, date: string) {
    const workspaceId = useWorkspaceIdForRequests()

    return useQuery({
        queryKey: ["class-attendance-week", classId, date, workspaceId],
        queryFn: () =>
            apiClient.get<ClassAttendanceWeekResponse>(ENDPOINTS.classes.attendanceWeek(classId as string), {
                workspaceId,
                params: { date },
            }),
        enabled: Boolean(classId && date),
        // Al cambiar de semana se conserva la anterior en pantalla mientras llega la nueva
        placeholderData: (previous) => previous,
    })
}

/** Carga la sesión de asistencia de una franja (con los registros por estudiante) para poder editarla. */
export function useLoadAttendanceSession(classId: string | undefined) {
    const workspaceId = useWorkspaceIdForRequests()

    return useCallback(
        async (date: string, scheduleSlotId: string): Promise<ClassAttendanceSessionResponse | null> => {
            if (!classId) return null
            const sessions = await apiClient.get<ClassAttendanceSessionResponse[]>(ENDPOINTS.classes.attendance(classId), {
                workspaceId,
                params: { date },
            })
            return sessions?.find((s) => s.scheduleSlotPublicId === scheduleSlotId) ?? null
        },
        [classId, workspaceId]
    )
}
