import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { Workspace, WorkspaceDetailsResponse } from "@/types/workspace"

export function useWorkspace(nanoId: string) {
    return useQuery({
        queryKey: queryKeys.workspaces.detail(nanoId),
        queryFn: async () => {
            const res = await apiClient.get<WorkspaceDetailsResponse | Workspace>(`/workspaces/${nanoId}`)
            const rawWs = ("workspace" in res ? res.workspace : res) as Workspace
            const ws: Workspace = {
                ...rawWs,
                nanoId: rawWs.nanoId || rawWs.publicId || nanoId,
                publicId: rawWs.publicId || rawWs.nanoId || nanoId,
                paletteId: rawWs.paletteId || "default",
                iconId: rawWs.iconId || "default",
            }
            return ws
        },
        enabled: !!nanoId,
    })
}