import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { TrashItem } from "@/types/trash"

interface ApiList<T> {
    data?: T[]
}

/** Papelera general del espacio: años, clases, tareas y archivos eliminados. Solo dueño y administradores. */
export function useWorkspaceTrash(enabled = true) {
    const workspaceId = useWorkspaceStore((s) => s.active?.nanoId)
    return useQuery({
        queryKey: ["workspace-trash", workspaceId],
        enabled: enabled && Boolean(workspaceId),
        // Se elimina desde muchas pantallas (años, clases, tareas, archivos), así que lo guardado casi nunca está al día:
        // cada vez que se abre la papelera se pide de nuevo, aunque la consulta global la dé por fresca por unos minutos.
        staleTime: 0,
        refetchOnMount: "always",
        queryFn: async () => {
            const res = await apiClient.get<TrashItem[] | ApiList<TrashItem>>("/trash")
            return Array.isArray(res) ? res : (res?.data ?? [])
        },
    })
}

/** Restaurar o borrar definitivamente cambia lo que ven años, clases, tareas y repositorio: se refresca todo. */
export function useRestoreTrashItem() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (item: Pick<TrashItem, "kind" | "id">) => apiClient.post(`/trash/${item.kind}/${item.id}/restore`, {}),
        onSuccess: () => queryClient.invalidateQueries(),
    })
}

export function usePurgeTrashItem() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (item: Pick<TrashItem, "kind" | "id">) => apiClient.delete(`/trash/${item.kind}/${item.id}`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workspace-trash"] }),
    })
}
