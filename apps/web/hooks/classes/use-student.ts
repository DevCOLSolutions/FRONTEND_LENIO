import { Estudiante } from "@/types/student"
import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"

export function useEstudiante(claseId: string, estudianteId: string) {
    return useQuery({
        queryKey: ["estudiante", claseId, estudianteId],
        queryFn: async () => {
            try {
                return await apiClient.get<Estudiante>(`/clases/${claseId}/estudiantes/${estudianteId}`)
            } catch (err) {
                return null
            }
        },
        enabled: !!claseId && !!estudianteId,
        retry: false,
    })
}