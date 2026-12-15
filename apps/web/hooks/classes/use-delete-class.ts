import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"

/**
 * DELETE /classes/{id}: sin `permanent` el backend solo archiva la clase; con `permanent=true` la borra con todo su contenido.
 * Eliminar borra de forma definitiva; archivar la saca de la lista sin borrar nada.
 */
function useRemoveClass(permanent: boolean) {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (classId: string) => {
            return await apiClient.delete(`/classes/${classId}${permanent ? "?permanent=true" : ""}`, {
                workspaceId,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["classes"] })
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["repository-breadcrumbs"] })
        },
    })
}

/** Elimina la clase de forma permanente, con sus actividades, notas y asistencia. */
export function useDeleteClass() {
    return useRemoveClass(true)
}

/** Archiva la clase: deja de aparecer en la lista pero conserva sus datos. */
export function useArchiveClass() {
    return useRemoveClass(false)
}

/** Restaura una clase archivada: vuelve a la lista con todos sus datos. */
export function useUnarchiveClass() {
    const queryClient = useQueryClient()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useMutation({
        mutationFn: async (classId: string) => {
            return await apiClient.post(`/classes/${classId}/unarchive`, {}, { workspaceId })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["classes"] })
            queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            queryClient.invalidateQueries({ queryKey: ["repository-breadcrumbs"] })
            queryClient.invalidateQueries({ queryKey: ["clase"] })
        },
    })
}
