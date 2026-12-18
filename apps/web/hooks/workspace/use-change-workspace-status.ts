import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { Workspace } from "@/types/workspace"

export type WorkspaceStatusValue = "Active" | "Archived" | "Suspended"

/** Cambia el estado de un espacio (solo la persona propietaria). Lo usa la pantalla de espacio inactivo para reactivarlo. */
export function useChangeWorkspaceStatus(nanoId: string) {
    const queryClient = useQueryClient()
    const setActive = useWorkspaceStore((s) => s.setActive)

    return useMutation({
        mutationFn: (status: WorkspaceStatusValue) =>
            apiClient.patch<Workspace>(`/workspaces/${nanoId}/status`, { status }),
        onSuccess: (workspace) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.detail(nanoId) })
            queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.all() })
            if (workspace) setActive({ ...workspace, nanoId: workspace.nanoId || workspace.publicId || nanoId })
        },
    })
}
