import { useQuery } from "@tanstack/react-query"
import { Tarea } from "@/types/homeworks"
import { apiClient } from "@/lib/api"

export function useTarea(claseId: string, nanoId: string) {
    return useQuery({
        queryKey: ["tarea", claseId, nanoId],
        queryFn: () => apiClient.get<Tarea>(`/clases/${claseId}/tareas/${nanoId}`),
        enabled: !!claseId && !!nanoId,
    })
}