import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { studentNotices } from "@/lib/student-notices"
import { useParams } from "next/navigation"
import { useWorkspaceStore } from "@/store/workspace-store"

export interface BulkRemoveStudentsResponse {
    removedCount: number
    removedStudentPublicIds: string[]
}

/**
 * 1. Hook para desmatricular a un solo estudiante de la clase
 */
export function useRemoveStudentFromClass(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId
    const effectiveClassId = classId || routeParams?.claseId || ""

    return useMutation({
        mutationFn: async ({ studentId, deleteHistory }: { studentId: string; deleteHistory?: boolean }) => {
            if (!effectiveClassId) {
                throw new Error("El identificador de la clase es requerido.")
            }
            await apiClient.delete(`/classes/${effectiveClassId}/students/${studentId}${deleteHistory ? "?deleteHistory=true" : ""}`, { workspaceId })
            return studentId
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-students", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["estudiantes", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["estudiantes"] })
            queryClient.invalidateQueries({ queryKey: ["class", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["clase", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["classes"] })
            studentNotices.removed()
        },
        onError: (err: any) => {
            studentNotices.removeFailed(err)
        },
    })
}

/**
 * 2. Hook para desmatricular múltiples estudiantes de la clase (Bulk Remove)
 */
export function useBulkRemoveStudentsFromClass(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId
    const effectiveClassId = classId || routeParams?.claseId || ""

    return useMutation({
        mutationFn: async ({ studentIds, deleteHistory = false }: { studentIds: string[]; deleteHistory?: boolean }) => {
            if (!effectiveClassId) {
                throw new Error("El identificador de la clase es requerido.")
            }
            const res = await apiClient.post<any>(
                `/classes/${effectiveClassId}/students/bulk-remove`,
                { studentIds, deleteHistory },
                { workspaceId }
            )
            const data: BulkRemoveStudentsResponse =
                res && typeof res === "object" && "data" in res && (res as any).data
                    ? (res as any).data
                    : res
            return data
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["class-students", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["estudiantes", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["estudiantes"] })
            queryClient.invalidateQueries({ queryKey: ["class", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["clase", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["classes"] })
            studentNotices.removedMany(data?.removedCount ?? 0)
        },
        onError: (err: any) => {
            studentNotices.removeManyFailed(err)
        },
    })
}
