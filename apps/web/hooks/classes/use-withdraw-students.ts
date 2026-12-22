import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { getApiErrorMessage } from "@/lib/api/translator"
import { studentNotices } from "@/lib/student-notices"
import { useWorkspaceStore } from "@/store/workspace-store"

function useClassStudentsRequest() {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return {
        post: (url: string, body: unknown) => apiClient.post(url, body, { workspaceId }),
        refresh: () => {
            for (const queryKey of [["estudiantes"], ["clase"], ["classes"], ["student-movements"]]) queryClient.invalidateQueries({ queryKey })
        },
    }
}

/** Retira estudiantes de la clase sin borrar su historial. */
export function useWithdrawStudents(claseId?: string) {
    const { post, refresh } = useClassStudentsRequest()
    return useMutation({
        mutationFn: ({ studentIds, reason }: { studentIds: string[]; reason?: string }) =>
            post(ENDPOINTS.classes.withdrawStudents(claseId!), { studentIds, reason: reason?.trim() || null }),
        onSuccess: (_data, { studentIds }) => {
            refresh()
            studentNotices.withdrawn(studentIds.length)
        },
        onError: (err) => studentNotices.withdrawFailed(getApiErrorMessage(err, "No se retiró a nadie. Intenta de nuevo.")),
    })
}

/** Devuelve a la clase a quienes estaban retirados. */
export function useReactivateStudents(claseId?: string) {
    const { post, refresh } = useClassStudentsRequest()
    return useMutation({
        mutationFn: ({ studentIds, reason }: { studentIds: string[]; reason?: string }) =>
            post(ENDPOINTS.classes.reactivateStudents(claseId!), { studentIds, reason: reason?.trim() || null }),
        onSuccess: (_data, { studentIds }) => {
            refresh()
            studentNotices.reactivated(studentIds.length)
        },
        onError: (err) => studentNotices.reactivateFailed(getApiErrorMessage(err, "No se reincorporó a nadie. Intenta de nuevo.")),
    })
}
