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
}

/** Traslada uno o varios estudiantes a otra clase. El backend lo hace todo o nada. */
export function useTransferStudents() {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: ({ sourceClaseId, targetClaseId, studentIds }: TransferStudentsParams) =>
            apiClient.post(ENDPOINTS.classes.transferStudents(sourceClaseId), { targetClassId: targetClaseId, studentIds }, { workspaceId }),
        onSuccess: (_data, { studentIds, targetName }) => {
            for (const queryKey of [["estudiantes"], ["student-transfers"], ["clase"], ["classes"]]) {
                queryClient.invalidateQueries({ queryKey })
            }
            studentNotices.transferred(studentIds.length, targetName)
        },
        onError: (err) => {
            studentNotices.transferFailed(getApiErrorMessage(err, "No se movió a nadie. Intenta de nuevo."))
        },
    })
}
