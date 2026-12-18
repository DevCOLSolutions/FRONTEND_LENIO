import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { ENDPOINTS } from "@/lib/api/endpoints"
import { buildCreateYearBody } from "@/lib/academic/create-year-body"
import type { CreateAcademicYearPayload } from "@/types/academic-year"

interface CreatedYear {
    id?: string
    name?: string
}

/**
 * Crea el año escolar del espacio personal durante el onboarding. Todavía no hay `/w/{id}` en la dirección,
 * por eso el espacio se indica de forma explícita en la petición.
 */
export function useCreateOnboardingAcademicYear(workspaceId?: string) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload: CreateAcademicYearPayload): Promise<CreatedYear> => {
            const res = await apiClient.post<CreatedYear | { data?: CreatedYear }>(
                ENDPOINTS.academicYears.create,
                buildCreateYearBody(payload),
                { workspaceId }
            )
            return (res && typeof res === "object" && "data" in res && res.data ? res.data : res) as CreatedYear
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["academic-years"] })
        },
    })
}
