import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { fileNotices } from "@/lib/repository-notices"

/**
 * Mostrar un elemento a todo el espacio, en solo lectura. Solo propietario o administrador.
 * PUT /api/v1/repository/nodes/{nodeId}/visibility
 */
export function useSetNodeVisibility() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ nodeId, visibleToAll }: { nodeId: string; name: string; visibleToAll: boolean }) =>
            apiClient.put(`/repository/nodes/${nodeId}/visibility`, { visibleToAll }),
        onSuccess: (_data, variables) => {
            fileNotices.visibilityChanged(variables.name, variables.visibleToAll)
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["repository-node-detail", variables.nodeId] })
        },
        onError: (error) =>
            fileNotices.visibilityFailed(error instanceof Error && error.message ? error.message : "Inténtalo otra vez en un momento."),
    })
}
