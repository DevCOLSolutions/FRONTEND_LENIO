import { useQuery } from "@tanstack/react-query"
import { Sesion } from "@/types/sesion"

interface SesionesResponse {
    items: Sesion[]
}

async function fetchSesiones(claseId: string, semana?: string) {
    const params = new URLSearchParams()

    if (semana) {
        params.set("semana", semana)
    }

    const query = params.toString()

    const res = await fetch(
        `/api/clases/${claseId}/sesiones${query ? `?${query}` : ""}`
    )

    if (!res.ok) {
        throw new Error("No se pudieron obtener las sesiones")
    }

    return res.json() as Promise<SesionesResponse>
}

export function useSesiones(claseId: string, semana?: string) {
    return useQuery({
        queryKey: ["sesiones", claseId, semana],
        queryFn: () => fetchSesiones(claseId, semana),
        enabled: !!claseId,
    })
}