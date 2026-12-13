import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Template } from "@/types/builderTemplate/template"
import { apiClient } from "@/lib/api"

interface UpdateTemplateInput {
    nanoId: string
    data: Partial<Pick<Template, "nombre" | "descripcion" | "categoria" | "generationStrategy" | "frecuencia">>
}

export function useUpdateTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ nanoId, data }: UpdateTemplateInput) =>
            apiClient.put<Template>(`/templates/${nanoId}`, data),
        onSuccess: (updated) => {
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            queryClient.setQueryData(["templates", updated.nanoId], updated)
        },
    })
}