import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { BatchEnrollStudentsPayload, BatchStudentItemDto } from "@/types/student"

export function useEnrollStudents(claseId: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (students: BatchStudentItemDto[]) => {
            const payload: BatchEnrollStudentsPayload = {
                students: students.map((s) => ({
                    studentPublicId: s.studentPublicId ?? null,
                    newStudentFirstName: s.newStudentFirstName.trim().toUpperCase(),
                    newStudentLastName: (s.newStudentLastName || "").trim().toUpperCase(),
                    newStudentCode: s.newStudentCode ? s.newStudentCode.trim().toUpperCase() : null,
                    newStudentEmail: s.newStudentEmail ? s.newStudentEmail.trim().toLowerCase() : null,
                    classObservations: s.classObservations ? s.classObservations.trim() : null,
                })),
            }

            const res = await apiClient.post<{ success?: boolean; data?: any }>(
                `/classes/${claseId}/students/batch`,
                payload,
                { workspaceId }
            )
            return res
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["estudiantes", claseId] })
            queryClient.invalidateQueries({ queryKey: ["classes"] })
            queryClient.invalidateQueries({ queryKey: ["clase", claseId] })
        },
    })
}
