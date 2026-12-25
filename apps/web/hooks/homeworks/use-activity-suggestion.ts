import { useMutation } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"

export interface ActivitySuggestion {
    suggestionId: string
    title: string
    description: string
}

/** Pide a la IA una actividad para la clase. No guarda nada: la persona la revisa y guarda la tarea como siempre. */
export function useGenerateActivity(claseId: string) {
    return useMutation({
        mutationFn: (topic: string) => apiClient.post<ActivitySuggestion>(ENDPOINTS.classes.aiActivities(claseId), { topic }),
    })
}

/** Anota que la propuesta no se usó. Si falla no se avisa: es solo un dato de calidad. */
export function useDiscardActivity(claseId: string) {
    return useMutation({
        mutationFn: (suggestionId: string) => apiClient.post<void>(`${ENDPOINTS.classes.aiActivities(claseId)}/${suggestionId}/discard`),
    })
}
