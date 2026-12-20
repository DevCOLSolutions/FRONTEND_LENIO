import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { RepositoryNodeDto, mapRepositoryNodeDtoToRepoNode } from "@/types/repository"
import { RepoNode } from "@/types/RepoNode"

export function useClassFiles(folderNodePublicId?: string | null, parentId?: string | null) {
    const effectiveParentId = parentId || folderNodePublicId || null

    return useQuery({
        queryKey: ["class-files", effectiveParentId ?? "root"],
        queryFn: async () => {
            const params = effectiveParentId ? { parentId: effectiveParentId } : undefined
            const res = await apiClient.get<RepositoryNodeDto[] | { data: RepositoryNodeDto[] }>("/repository/nodes", {
                params,
            })
            const list: RepositoryNodeDto[] = Array.isArray(res) ? res : res?.data || []
            return list.map(mapRepositoryNodeDtoToRepoNode)
        },
        enabled: Boolean(effectiveParentId),
    })
}