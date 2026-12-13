import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { sileo } from "sileo"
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
        mutationFn: async (studentId: string) => {
            if (!effectiveClassId) {
                throw new Error("El identificador de la clase es requerido.")
            }
            await apiClient.delete(`/classes/${effectiveClassId}/students/${studentId}`, { workspaceId })
            return studentId
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-students", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["estudiantes", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["estudiantes"] })
            queryClient.invalidateQueries({ queryKey: ["class", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["clase", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["classes"] })
            sileo.success({
                title: "Estudiante retirado",
                description: "El estudiante ha sido desmatriculado de esta clase.",
            })
        },
        onError: (err: any) => {
            sileo.error({
                title: "Error al retirar estudiante",
                description:
                    err?.response?.data?.message ||
                    err?.message ||
                    "No se pudo retirar al estudiante de la clase.",
            })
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
        mutationFn: async (studentIds: string[]) => {
            if (!effectiveClassId) {
                throw new Error("El identificador de la clase es requerido.")
            }
            const res = await apiClient.post<any>(
                `/classes/${effectiveClassId}/students/bulk-remove`,
                { studentIds },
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
            sileo.success({
                title: "Estudiantes retirados",
                description: `Se han desmatriculado ${data?.removedCount ?? 0} estudiantes de la clase.`,
            })
        },
        onError: (err: any) => {
            sileo.error({
                title: "Error en retiro masivo",
                description:
                    err?.response?.data?.message ||
                    err?.message ||
                    "No se pudieron desmatricular los estudiantes seleccionados.",
            })
        },
    })
}
