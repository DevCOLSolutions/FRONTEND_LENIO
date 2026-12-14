import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Template } from "@/types/builderTemplate/template"
import { documentApi } from "@/lib/builderTemplate/document-api"

interface UpdateTemplateInput {
    nanoId: string
    data: Partial<Pick<Template, "nombre" | "descripcion" | "categoria" | "generationStrategy" | "tipo">>
}

export function useUpdateTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ nanoId, data }: UpdateTemplateInput) => documentApi.update(nanoId, data),
        onSuccess: (updated) => {
            queryClient.invalidateQueries({ queryKey: ["templates", "list"] })
            queryClient.setQueryData(["templates", updated.nanoId], updated)
        },
    })
}
