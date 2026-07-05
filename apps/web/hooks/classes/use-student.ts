import { Estudiante } from "@/types/student"
import { useQuery } from "@tanstack/react-query"

async function fetchEstudiante(claseId: string, estudianteId: string) {
    const res = await fetch(`/api/clases/${claseId}/estudiantes/${estudianteId}`)
    if (res.status === 404) throw new Error("Estudiante no encontrado")
    if (!res.ok) throw new Error("Error inesperado")
    return res.json() as Promise<Estudiante>
}

export function useEstudiante(claseId: string, estudianteId: string) {
    return useQuery({
        queryKey: ["estudiante", claseId, estudianteId],
        queryFn: () => fetchEstudiante(claseId, estudianteId),
        enabled: !!claseId && !!estudianteId,
    })
}