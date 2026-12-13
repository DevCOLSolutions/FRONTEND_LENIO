import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { CreateStudentPayload, StudentResponse } from "@/types/student"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { sileo } from "sileo"

export interface CreateStudentParams {
    payload: CreateStudentPayload
    claseId?: string | null
}

export function useCreateStudent() {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async ({ payload, claseId }: CreateStudentParams) => {
            // 1. Crear el estudiante en el sistema global / workspace (nombres siempre en mayúsculas)
            const sanitizedPayload: CreateStudentPayload = {
                ...payload,
                firstName: payload.firstName.trim().toUpperCase(),
                lastName: payload.lastName.trim().toUpperCase(),
            }

            const createdStudent = await apiClient.post<StudentResponse>(
                ENDPOINTS.students.create,
                sanitizedPayload,
                { workspaceId }
            )

            const studentId = createdStudent?.id

            // 2. Si se proporcionó una clase, matricular al estudiante creado en la clase
            let enrollment: any = null
            if (claseId && studentId) {
                try {
                    enrollment = await apiClient.post(
                        `/classes/${claseId}/students`,
                        {
                            studentPublicId: studentId,
                            classObservations: payload.generalObservations ?? null,
                        },
                        { workspaceId }
                    )
                } catch (enrollError) {
                    console.error("Error al matricular el estudiante en la clase:", enrollError)
                    // No fallamos la creación global, pero propagamos o advertimos
                    throw enrollError
                }
            }

            return {
                student: createdStudent,
                enrollment,
            }
        },
        onSuccess: (_data, variables) => {
            const targetClaseId = variables.claseId ?? routeParams?.claseId
            if (targetClaseId) {
                queryClient.invalidateQueries({ queryKey: ["estudiantes", targetClaseId] })
                queryClient.invalidateQueries({ queryKey: ["clase", targetClaseId] })
            }
            queryClient.invalidateQueries({ queryKey: ["classes"] })
            queryClient.invalidateQueries({ queryKey: ["students"] })
            queryClient.invalidateQueries({ queryKey: ["students", "next-code"] })
            queryClient.invalidateQueries({ queryKey: ["students-directory"] })
        },
        onError: (error: any) => {
            const isConflict =
                error?.status === 409 ||
                error?.statusCode === 409 ||
                error?.response?.status === 409 ||
                error?.data?.status === 409 ||
                error?.detail?.includes("already exists") ||
                error?.data?.detail?.includes("already exists") ||
                error?.message?.includes("already exists") ||
                error?.message?.includes("Conflict")
            const msg = isConflict
                ? "Este código ya está en uso por otro estudiante en este espacio de trabajo."
                : (error?.data?.detail || error?.message || "No se pudo registrar al estudiante.")
            sileo.error({
                title: isConflict ? "Conflicto de código" : "Error al registrar",
                description: msg,
            })
        },
    })
}
