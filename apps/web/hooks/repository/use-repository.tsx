import { Section } from "@/context/context-repository"
import { RepoNode } from "@/types/RepoNode"
import { useQuery } from "@tanstack/react-query"
import { useWorkspaceStore } from "@/store/workspace-store"
import { apiClient } from "@/lib/api"

interface RepositorioResponse {
    items: RepoNode[]
}

export function useRepositoryQuery(section: Section, parentId: string | null, explicitWorkspaceId?: string) {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = explicitWorkspaceId ?? activeWorkspace?.nanoId

    return useQuery({
        queryKey: ["repositorio", workspaceId, section, parentId],
        queryFn: () =>
            apiClient.get<RepositorioResponse>("/repositorio", {
                params: {
                    section,
                    parentId: parentId ?? "null",
                    workspaceId,
                },
            }),
        enabled: !!workspaceId,
    })
}