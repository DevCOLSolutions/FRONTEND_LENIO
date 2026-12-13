import { useQuery } from "@tanstack/react-query"
import { Sesion } from "@/types/sesion"
import { apiClient } from "@/lib/api"

export function useSesion(claseId: string, nanoId: string) {
    return useQuery({
        queryKey: ["sesion", claseId, nanoId],
        queryFn: async () => {
            try {
                return await apiClient.get<Sesion>(`/clases/${claseId}/sesiones/${nanoId}`)
            } catch (err) {
                return null
            }
        },
        enabled: !!claseId && !!nanoId,
        retry: false,
    })
}