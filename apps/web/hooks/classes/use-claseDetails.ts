import { Clase } from "@/types/classes"
import { useQuery } from "@tanstack/react-query"


async function fetchClase(nanoId: string) {
    const res = await fetch(`/api/clases/${nanoId}`)
    if (res.status === 404) throw new Error("Clase no encontrada")
    if (!res.ok) throw new Error("Error inesperado")
    return res.json() as Promise<Clase>
}

export function useClase(nanoId: string) {
    return useQuery({
        queryKey: ["clase", nanoId],
        queryFn: () => fetchClase(nanoId),
        enabled: !!nanoId,
    })
}