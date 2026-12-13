import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Template, TemplateGenerationStrategy, Frecuencia } from "@/types/builderTemplate/template"
import { apiClient } from "@/lib/api"

interface CreateTemplateInput {
    nombre: string
    descripcion?: string
    categoria?: string
    generationStrategy: TemplateGenerationStrategy
    frecuencia?: Frecuencia
}

export function useCreateTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (input: CreateTemplateInput) =>
            apiClient.post<Template>("/templates", input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["templates"] })
        },
    })
}