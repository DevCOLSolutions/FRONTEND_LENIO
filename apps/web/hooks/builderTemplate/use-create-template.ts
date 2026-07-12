import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Template, TemplateGenerationStrategy, Frecuencia } from "@/types/builderTemplate/template"

interface CreateTemplateInput {
    nombre: string
    descripcion?: string
    categoria?: string
    generationStrategy: TemplateGenerationStrategy
    frecuencia?: Frecuencia
}

async function createTemplate(input: CreateTemplateInput) {
    const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
    })
    if (!res.ok) throw new Error("Error al crear el formato")
    return res.json() as Promise<Template>
}

export function useCreateTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: createTemplate,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["templates"] })
        },
    })
}