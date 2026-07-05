import { Estudiante } from "@/types/student"
import { useQuery } from "@tanstack/react-query"

interface EstudiantesResponse {
    items: Estudiante[]
}

async function fetchEstudiantes(claseId: string) {
    const res = await fetch(`/api/clases/${claseId}/estudiantes`)
    if (!res.ok) throw new Error("Error al cargar estudiantes")
    return res.json() as Promise<EstudiantesResponse>
}

export function useEstudiantes(claseId: string) {
    return useQuery({
        queryKey: ["estudiantes", claseId],
        queryFn: () => fetchEstudiantes(claseId),
        enabled: !!claseId,
    })
}