import { useQuery } from "@tanstack/react-query"
import { Clase, ClassDto, EstadoClase, mapClassDtoToClase } from "@/types/classes"
import { useWorkspaceStore } from "@/store/workspace-store"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { useParams } from "next/navigation"

export interface ClasesResponse {
    items: Clase[]
}

export interface UseClasesParams {
    estado?: EstadoClase
    año?: number
    workspaceId?: string
}

export function useClases(params: UseClasesParams = {}) {
    const routeParams = useParams<{ nanoId: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const workspaceId = params.workspaceId ?? routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId

    return useQuery({
        queryKey: queryKeys.classes.list(workspaceId, params),
        queryFn: async () => {
            const res = await apiClient.get<ClassDto[] | { data?: ClassDto[]; items?: ClassDto[] }>(
                "/classes",
                {
                    workspaceId,
                }
            )

            let rawList: ClassDto[] = []
            if (Array.isArray(res)) {
                rawList = res
            } else if (res && typeof res === "object") {
                if (Array.isArray(res.data)) rawList = res.data
                else if (Array.isArray(res.items)) rawList = res.items
            }

            const items: Clase[] = rawList.map(mapClassDtoToClase)

            return {
                items,
            }
        },
        enabled: !!workspaceId,
    })
}