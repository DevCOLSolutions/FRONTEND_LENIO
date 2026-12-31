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
    /** Año escolar (id). Es lo que separa las clases de cada año; sin él, el servidor usa el año activo. */
    academicYearPublicId?: string
    workspaceId?: string
    /** Incluye también las clases archivadas (por defecto el servidor solo manda las activas). */
    includeArchived?: boolean
    /** Todas las clases del colegio, para organizarlas. Sin él, un docente con cargo recibe solo las suyas. */
    wholeSchool?: boolean
    /** Espera a tener todos los datos antes de pedir (por ejemplo, el año). */
    enabled?: boolean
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
                    params:
                        params.academicYearPublicId || params.includeArchived || params.wholeSchool
                            ? {
                                  ...(params.academicYearPublicId ? { academicYearPublicId: params.academicYearPublicId } : {}),
                                  ...(params.includeArchived ? { includeArchived: true } : {}),
                                  ...(params.wholeSchool ? { wholeSchool: true } : {}),
                              }
                            : undefined,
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
        enabled: !!workspaceId && params.enabled !== false,
    })
}