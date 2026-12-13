import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"

export function useDeleteClass() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (classId: string) => {
            return await apiClient.delete(`/classes/${classId}`, {
                workspaceId,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["classes"] })
        },
    })
}
