import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { TrashNodeItem, RepositoryNodeItem, ApiResponse } from "@/types/repository"
import { sileo } from "sileo"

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
        mutationFn: async (nodeId: string) => {
            await apiClient.delete(`/repository/nodes/${nodeId}`)
            return nodeId
        },
        onSuccess: (nodeId, variables) => {
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["class-files"] })
            queryClient.invalidateQueries({ queryKey: ["repository-trash"] })
            queryClient.invalidateQueries({ queryKey: ["repository-storage"] })

            // Toast informativo con opción "Deshacer"
            sileo.action({
                title: "Elemento movido a la papelera",
                description: "Se conservará por 30 días antes de su purga definitiva.",
                button: {
                    title: "Deshacer",
                    onClick: async () => {
                        try {
                            await restoreMutation.mutateAsync(nodeId)
                        } catch (err: any) {
                            sileo.error({
                                title: "Error al deshacer",
                                description: "No se pudo restaurar el elemento.",
                            })
                        }
                    },
                },
            })
        },
        onError: (err: any) => {
            sileo.error({
                title: "Error al eliminar",
                description:
                    err?.response?.data?.message ||
                    err?.message ||
                    "No se pudo mover el elemento a la papelera.",
            })
        },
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
            queryClient.invalidateQueries({ queryKey: ["repository-trash"] })
            queryClient.invalidateQueries({ queryKey: ["repository-storage"] })

            sileo.success({
                title: "Elemento restaurado con éxito",
                description: node?.name
                    ? `"${node.name}" ha vuelto a su ubicación original.`
                    : "El elemento ha sido restaurado correctamente.",
            })
        },
        onError: (err: any) => {
            sileo.error({
                title: "Error al restaurar",
                description:
                    err?.response?.data?.message ||
                    err?.message ||
                    "No se pudo restaurar el elemento de la papelera.",
            })
        },
    })
}

/**
 * 4. Eliminación definitiva individual (Hard Delete irreversible)
 * DELETE /api/v1/repository/trash/{nodeId}
 */
export function useHardDeleteTrashNode() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (nodeId: string) => {
            await apiClient.delete(`/repository/trash/${nodeId}`)
            return nodeId
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["repository-trash"] })
            queryClient.invalidateQueries({ queryKey: ["repository-storage"] })

            sileo.success({
                title: "Elemento eliminado definitivamente",
                description: "El elemento y sus datos han sido borrados de forma permanente.",
            })
        },
        onError: (err: any) => {
            sileo.error({
                title: "Error al eliminar definitivamente",
                description:
                    err?.response?.data?.message ||
                    err?.message ||
                    "No se pudo eliminar el elemento de la papelera.",
            })
        },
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

            sileo.success({
                title: "Papelera vaciada correctamente",
                description: "Se han eliminado todos los elementos de la papelera de forma permanente.",
            })
        },
        onError: (err: any) => {
            sileo.error({
                title: "Error al vaciar la papelera",
                description:
                    err?.response?.data?.message ||
                    err?.message ||
                    "No se pudo vaciar la papelera en este momento.",
            })
        },
    })
}
