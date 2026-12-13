import { useQuery } from "@tanstack/react-query"
import { EstadoTarea, Tarea } from "@/types/homeworks"
import { apiClient } from "@/lib/api"

interface TareasResponse {
    items: Tarea[]
}

export function useTareas(claseId: string, estado?: EstadoTarea) {
    return useQuery({
        queryKey: ["tareas", claseId, estado],
        queryFn: () =>
            apiClient.get<TareasResponse>(`/clases/${claseId}/tareas`, {
                params: { estado },
            }),
        enabled: !!claseId,
    })
}