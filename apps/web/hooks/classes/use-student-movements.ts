import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"

export interface StudentMovement {
    movementId: string
    type: "Withdrawn" | "Reactivated" | "Transferred"
    occurredAtUtc: string
    performedByName?: string | null
    reason?: string | null
}

/** Retiros, reingresos y traslados de un estudiante en una clase, del más reciente al más antiguo. */
export function useStudentMovements(claseId?: string, studentId?: string, enabled = true) {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useQuery({
        queryKey: ["student-movements", claseId, studentId, workspaceId],
        queryFn: async () => {
            const res = await apiClient.get<StudentMovement[] | { data?: StudentMovement[] }>(
                ENDPOINTS.classes.studentMovements(claseId!, studentId!),
                { workspaceId }
            )
            return Array.isArray(res) ? res : (res?.data ?? [])
        },
        enabled: Boolean(claseId && studentId) && enabled,
        // Se puede reincorporar desde otros sitios: siempre se pide al abrir
        staleTime: 0,
        retry: false,
    })
}
