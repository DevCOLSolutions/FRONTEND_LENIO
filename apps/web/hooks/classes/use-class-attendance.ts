import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { RecordClassAttendanceRequest, ClassAttendanceSessionResponse } from "@/types/schedule-cycles"
import { sileo } from "sileo"

export function useRecordClassAttendance(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const effectiveClassId = classId || routeParams?.claseId

    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const effectiveWorkspaceId =
        routeParams?.nanoId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        urlMatch?.[1]

    return useMutation({
        mutationFn: async (payload: RecordClassAttendanceRequest) => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")

            const endpoint = ENDPOINTS.classes.attendance(effectiveClassId)
            const res = await apiClient.post<ClassAttendanceSessionResponse | { data: ClassAttendanceSessionResponse }>(
                endpoint,
                payload,
                { workspaceId: effectiveWorkspaceId }
            )

            if (res && typeof res === "object" && "data" in res) {
                return (res as { data: ClassAttendanceSessionResponse }).data as ClassAttendanceSessionResponse
            }
            return res as ClassAttendanceSessionResponse
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-cycle-calendar"] })
            queryClient.invalidateQueries({ queryKey: ["class-attendance-week"] })
            queryClient.invalidateQueries({ queryKey: ["class-attendance-sessions"] })
            queryClient.invalidateQueries({ queryKey: ["estudiantes", effectiveClassId] })
            sileo.success({
                title: "Asistencia registrada",
                description: "La sesión y el estado de asistencia de los estudiantes han sido guardados.",
            })
        },
        onError: (err) => {
            sileo.error({
                title: "Error al guardar asistencia",
                description: err?.message || "No se pudo registrar la asistencia.",
            })
        },
    })
}
