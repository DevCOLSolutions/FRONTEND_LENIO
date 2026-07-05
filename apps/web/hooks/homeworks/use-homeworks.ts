import { useQuery } from "@tanstack/react-query"
import { EstadoTarea, Tarea } from "@/types/homeworks"

interface TareasResponse {
    items: Tarea[]
}

async function fetchTareas(claseId: string, estado?: EstadoTarea) {
    const params = new URLSearchParams()
    if (estado) params.set("estado", estado)
    const res = await fetch(`/api/clases/${claseId}/tareas?${params.toString()}`)
    if (!res.ok) throw new Error("Error al cargar tareas")
    return res.json() as Promise<{ items: Tarea[] }>
}

export function useTareas(claseId: string, estado?: EstadoTarea) {
    return useQuery({
        queryKey: ["tareas", claseId, estado],
        queryFn: () => fetchTareas(claseId, estado),
        enabled: !!claseId,
    })
}