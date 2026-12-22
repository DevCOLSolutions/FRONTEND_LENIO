import { useQuery } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"

export interface TransferPeriodGrade {
    periodNumber: number
    sourcePeriodName: string
    finalScore: number | null
    sourceMinGrade: number
    sourceMaxGrade: number
    sourceDecimalPlaces: number
    countsTowardAnnual: boolean
}

export interface StudentTransfer {
    transferId: string
    transferredAtUtc: string
    sourceClassName: string
    targetClassName: string
    sourceAttendancePercentage: number | null
    periodGrades: TransferPeriodGrade[]
}

/** Historial de traslados de un estudiante, del más reciente al más antiguo. */
export function useStudentTransfers(studentId?: string, enabled = true) {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useQuery({
        queryKey: ["student-transfers", studentId, workspaceId],
        queryFn: async () => {
            const res = await apiClient.get<StudentTransfer[] | { data?: StudentTransfer[] }>(
                ENDPOINTS.students.transfers(studentId!),
                { workspaceId }
            )
            return Array.isArray(res) ? res : (res?.data ?? [])
        },
        enabled: Boolean(studentId) && enabled,
        retry: false,
    })
}
