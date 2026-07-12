import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Template } from "@/types/builderTemplate/template"

interface UpdateTemplateInput {
    nanoId: string
    data: Partial<Pick<Template, "nombre" | "descripcion" | "categoria" | "generationStrategy" | "frecuencia">>
}

async function updateTemplate({ nanoId, data }: UpdateTemplateInput) {
    const res = await fetch(`/api/templates/${nanoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error("Error al actualizar el formato")
    return res.json() as Promise<Template>
}

export function useUpdateTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: updateTemplate,
        onSuccess: (updated) => {
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            queryClient.setQueryData(["templates", updated.nanoId], updated)
        },
    })
}