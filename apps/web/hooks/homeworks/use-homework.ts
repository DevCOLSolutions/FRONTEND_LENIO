import { useQuery } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { mapAssignmentToTarea } from "@/lib/homeworks"
import type { AssignmentDto, Tarea } from "@/types/homeworks"

export function useTarea(claseId: string, id: string) {
    return useQuery({
        queryKey: ["tarea", claseId, id],
        queryFn: async (): Promise<Tarea> => {
            const dto = await apiClient.get<AssignmentDto>(`${ENDPOINTS.classes.assignments(claseId)}/${id}`)
            return mapAssignmentToTarea(dto, claseId)
        },
        enabled: !!claseId && !!id,
    })
}
