import { useQuery } from "@tanstack/react-query"
import { Sesion } from "@/types/sesion"

async function fetchSesion(claseId: string, nanoId: string) {
    const res = await fetch(`/api/clases/${claseId}/sesiones/${nanoId}`)

    if (res.status === 404) {
        throw new Error("Sesión no encontrada")
    }

    if (!res.ok) {
        throw new Error("Error al obtener la sesión")
    }

    return res.json() as Promise<Sesion>
}

export function useSesion(claseId: string, nanoId: string) {
    return useQuery({
        queryKey: ["sesion", claseId, nanoId],
        queryFn: () => fetchSesion(claseId, nanoId),
        enabled: !!claseId && !!nanoId,
    })
}