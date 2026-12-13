import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useParams } from "next/navigation"
import { ClassAttendanceSessionResponse } from "@/types/schedule-cycles"

interface AttendanceStatusOption {
    code: string
    isPresent: boolean
}

function unwrap<T>(res: unknown): T {
    if (res && typeof res === "object" && "data" in (res as object)) {
        return (res as { data: T }).data
    }
    return res as T
}

/** Fecha local de hoy en formato YYYY-MM-DD */
export function todayLocal() {
    const d = new Date()
    const pad = (n: number) => String(n).padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export interface TodayAttendance {
    isLoading: boolean
    /** Hay una asistencia registrada hoy para la clase */
    hasSession: boolean
    /** Ids de los estudiantes presentes según la asistencia de hoy */
    presentIds: Set<string>
}

/**
 * Asistencia registrada hoy en la clase. Los estados que cuentan como "presente"
 * salen de la configuración de asistencia de la propia clase.
 */
export function useTodayAttendance(claseId?: string, enabled = true): TodayAttendance {
    const routeParams = useParams<{ nanoId?: string }>()
    const workspaceId = routeParams?.nanoId
    const date = todayLocal()

    const query = useQuery({
        queryKey: ["class-attendance-today", claseId, date],
        enabled: enabled && !!claseId,
        queryFn: async () => {
            const [sessionsRes, setupRes] = await Promise.all([
                apiClient.get<unknown>(`/classes/${claseId}/attendance`, { workspaceId, params: { date } }),
                apiClient.get<unknown>(`/classes/${claseId}/attendance-setup`, { workspaceId }),
            ])
            const sessions = unwrap<ClassAttendanceSessionResponse[]>(sessionsRes) ?? []
            const setup = unwrap<{ options?: AttendanceStatusOption[] }>(setupRes)
            const presentCodes = new Set(
                (setup?.options ?? []).filter((o) => o.isPresent).map((o) => o.code.toUpperCase())
            )
            const todays = sessions.filter((s) => s.date === date)
            const records = todays.flatMap((s) => s.records ?? [])
            const presentIds = new Set(
                records.filter((r) => presentCodes.has(r.statusCode.toUpperCase())).map((r) => r.studentId)
            )
            return { hasSession: records.length > 0, presentIds }
        },
    })

    return {
        isLoading: query.isLoading,
        hasSession: query.data?.hasSession ?? false,
        presentIds: query.data?.presentIds ?? new Set<string>(),
    }
}
