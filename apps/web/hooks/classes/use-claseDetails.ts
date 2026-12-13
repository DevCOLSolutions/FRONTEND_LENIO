import { Clase, ClassDto, mapClassDtoToClase } from "@/types/classes"
import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"

export function useClase(nanoId: string) {
    const routeParams = useParams<{ nanoId: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useQuery({
        queryKey: ["clase", nanoId, workspaceId],
        queryFn: async () => {
            const raw = await apiClient.get<ClassDto | Clase>(`/classes/${nanoId}`, {
                workspaceId,
            })
            if ("name" in raw && "subject" in raw) {
                return mapClassDtoToClase(raw as ClassDto)
            }
            return raw as Clase
        },
        enabled: !!nanoId,
    })
}