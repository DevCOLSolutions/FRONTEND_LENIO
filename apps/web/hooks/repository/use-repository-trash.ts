import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { TrashNodeItem, RepositoryNodeItem, ApiResponse } from "@/types/repository"
import { errorText, trashNotices } from "@/lib/repository-notices"

/** Lo que se manda a la papelera o se borra: su id y, para los avisos, su nombre y si es carpeta. */
export interface TrashTarget {
    nodeId: string
    name?: string
    isFolder?: boolean
}

/**
 * 1. Listar elementos en la papelera de reciclaje
 * GET /api/v1/repository/trash
 */
export function useTrashNodes() {
    return useQuery({
        queryKey: ["repository-trash"],
        queryFn: async () => {
            const res = await apiClient.get<TrashNodeItem[] | ApiResponse<TrashNodeItem[]>>("/repository/trash")
            const list: TrashNodeItem[] = Array.isArray(res) ? res : res?.data || []
            return list
        },
    })
}

/**
 * 2. Mover elemento a la papelera (Soft Delete con retención de 30 días)
 * DELETE /api/v1/repository/nodes/{nodeId}
 */
export function useMoveToTrash() {
    const queryClient = useQueryClient()
    const restoreMutation = useRestoreTrashNode()

    return useMutation({
        mutationFn: async ({ nodeId }: TrashTarget) => {
            await apiClient.delete(`/repository/nodes/${nodeId}`)
            return nodeId
        },
        onSuccess: (nodeId, variables) => {
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["class-files"] })
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            queryClient.invalidateQueries({ queryKey: ["repository-trash"] })
            queryClient.invalidateQueries({ queryKey: ["repository-storage"] })

            trashNotices.moved(variables, () => {
                restoreMutation.mutate(nodeId, { onError: () => trashNotices.restoreFailed() })
            })
        },
        onError: (err) => trashNotices.moveFailed(errorText(err)),
    })
}

/**
 * 3. Restaurar elemento de la papelera a su carpeta original
 * POST /api/v1/repository/trash/{nodeId}/restore
 */
export function useRestoreTrashNode() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (nodeId: string) => {
            const res = await apiClient.post<RepositoryNodeItem | ApiResponse<RepositoryNodeItem>>(
                `/repository/trash/${nodeId}/restore`
            )
            const node: RepositoryNodeItem = res && "data" in res && (res as any).data ? (res as any).data : res
            return node
        },
        onSuccess: (node) => {
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["class-files"] })
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            queryClient.invalidateQueries({ queryKey: ["repository-trash"] })
            queryClient.invalidateQueries({ queryKey: ["repository-storage"] })

            trashNotices.restored(node?.name)
        },
        onError: () => trashNotices.restoreFailed(),
    })
}

/**
 * 4. Eliminación definitiva individual (Hard Delete irreversible)
 * DELETE /api/v1/repository/trash/{nodeId}
 */
export function useHardDeleteTrashNode() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ nodeId }: TrashTarget) => {
            await apiClient.delete(`/repository/trash/${nodeId}`)
            return nodeId
        },
        onSuccess: (_nodeId, variables) => {
            queryClient.invalidateQueries({ queryKey: ["repository-trash"] })
            queryClient.invalidateQueries({ queryKey: ["repository-storage"] })

            trashNotices.deleted(variables.name)
        },
        onError: () => trashNotices.deleteFailed(),
    })
}

/**
 * 5. Vaciar papelera completa (Hard Delete masivo)
 * DELETE /api/v1/repository/trash
 */
export function useEmptyTrash() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async () => {
            await apiClient.delete("/repository/trash")
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["repository-trash"] })
            queryClient.invalidateQueries({ queryKey: ["repository-storage"] })

            trashNotices.emptied()
        },
        onError: () => trashNotices.emptyFailed(),
    })
}
