import { useQuery } from "@tanstack/react-query"
import { Sesion } from "@/types/sesion"
import { apiClient } from "@/lib/api"

interface SesionesResponse {
    items: Sesion[]
}

export function useSesiones(claseId: string, semana?: string) {
    return useQuery({
        queryKey: ["sesiones", claseId, semana],
        queryFn: async () => {
            try {
                return await apiClient.get<SesionesResponse>(`/clases/${claseId}/sesiones`, {
                    params: { semana },
                })
            } catch (err) {
                // Endpoint aún no implementado en backend - fallback seguro
                return { items: [] }
            }
        },
        enabled: !!claseId,
        retry: false,
    })
}