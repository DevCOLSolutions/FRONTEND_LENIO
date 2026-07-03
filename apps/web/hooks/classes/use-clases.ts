import { useQuery } from "@tanstack/react-query"
import { Clase, EstadoClase } from "@/types/classes"

interface ClasesResponse {
    items: Clase[]
}

interface UseClasesParams {
    estado?: EstadoClase
    año?: number
}

async function fetchClases({ estado, año }: UseClasesParams) {
    const params = new URLSearchParams()
    if (estado) params.set("estado", estado)
    if (año) params.set("año", año.toString())

    const res = await fetch(`/api/clases?${params.toString()}`)
    if (!res.ok) throw new Error("Error al cargar las clases")
    return res.json() as Promise<ClasesResponse>
}

export function useClases(params: UseClasesParams = {}) {
    return useQuery({
        queryKey: ["clases", params],
        queryFn: () => fetchClases(params),
    })
}