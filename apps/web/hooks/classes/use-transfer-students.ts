import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { getApiErrorMessage } from "@/lib/api/translator"
import { studentNotices } from "@/lib/student-notices"
import { useWorkspaceStore } from "@/store/workspace-store"

interface TransferStudentsParams {
    sourceClaseId: string
    targetClaseId: string
    targetName: string
    studentIds: string[]
    reason?: string
}

/** Traslada uno o varios estudiantes a otra clase. El backend lo hace todo o nada. */
export function useTransferStudents() {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: ({ sourceClaseId, targetClaseId, studentIds, reason }: TransferStudentsParams) =>
            apiClient.post(ENDPOINTS.classes.transferStudents(sourceClaseId), { targetClassId: targetClaseId, studentIds, reason: reason?.trim() || null }, { workspaceId }),
        onSuccess: (_data, { studentIds, targetName }) => {
            for (const queryKey of [["estudiantes"], ["student-transfers"], ["student-movements"], ["clase"], ["classes"]]) {
                queryClient.invalidateQueries({ queryKey })
            }
            studentNotices.transferred(studentIds.length, targetName)
        },
        onError: (err) => {
            studentNotices.transferFailed(getApiErrorMessage(err, "No se movió a nadie. Intenta de nuevo."))
        },
    })
}
