import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { ENDPOINTS } from "@/lib/api/endpoints"

export interface DeleteStudentParams {
    studentId: string
    claseId?: string | null
}

export function useDeleteStudent() {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ studentId, claseId }: DeleteStudentParams) => {
            if (!studentId) {
                throw new Error("El identificador del estudiante es requerido.")
            }

            let effectiveClassId = claseId || routeParams?.claseId
            if (!effectiveClassId && typeof window !== "undefined") {
                const match = window.location.pathname.match(/\/classes\/([^\/]+)/)
                if (match && match[1]) {
                    effectiveClassId = match[1]
                }
            }

            // Si hay claseId, se elimina de la clase específica
            if (effectiveClassId) {
                return await apiClient.delete<{ success?: boolean; data?: any }>(
                    ENDPOINTS.classes.student(effectiveClassId, studentId),
                    { workspaceId }
                )
            }

            // De lo contrario, se intenta la eliminación institucional global
            return await apiClient.delete<{ success?: boolean; data?: any }>(
                ENDPOINTS.students.byId(studentId),
                {
                    workspaceId,
                    headers: workspaceId ? { "X-Workspace-Id": workspaceId } : undefined,
                }
            )
        },
        onSuccess: (_data, variables) => {
            const targetClaseId = variables.claseId ?? routeParams?.claseId
            if (targetClaseId) {
                queryClient.invalidateQueries({ queryKey: ["estudiantes", targetClaseId] })
                queryClient.invalidateQueries({ queryKey: ["clase", targetClaseId] })
                queryClient.invalidateQueries({ queryKey: ["classes", targetClaseId] })
            }
            queryClient.invalidateQueries({ queryKey: ["estudiantes"] })
            queryClient.invalidateQueries({ queryKey: ["students"] })
            queryClient.invalidateQueries({ queryKey: ["students", "next-code"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory"] })
            queryClient.invalidateQueries({ queryKey: ["classes"] })
        },
    })
}
