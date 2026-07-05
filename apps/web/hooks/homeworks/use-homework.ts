import { useQuery } from "@tanstack/react-query"
import { Tarea } from "@/types/homeworks"

async function fetchTarea(claseId: string, nanoId: string) {
    const res = await fetch(`/api/clases/${claseId}/tareas/${nanoId}`)
    if (res.status === 404) throw new Error("Tarea no encontrada")
    if (!res.ok) throw new Error("Error inesperado")
    return res.json() as Promise<Tarea>
}

export function useTarea(claseId: string, nanoId: string) {
    return useQuery({
        queryKey: ["tarea", claseId, nanoId],
        queryFn: () => fetchTarea(claseId, nanoId),
        enabled: !!claseId && !!nanoId,
    })
}