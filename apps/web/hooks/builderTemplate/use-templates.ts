import { useQuery } from "@tanstack/react-query"
import { Template } from "@/types/builderTemplate/template"

export interface TemplateListItem extends Template {
    tienePublicada: boolean
    tieneBorradorPendiente: boolean
}

async function fetchTemplates(categoria?: string) {
    const params = new URLSearchParams()
    if (categoria) params.set("categoria", categoria)

    const res = await fetch(`/api/templates?${params}`)
    if (!res.ok) throw new Error("Error al cargar formatos")
    return res.json() as Promise<{ items: TemplateListItem[] }>
}

export function useTemplates(categoria?: string) {
    return useQuery({
        queryKey: ["templates", { categoria }],
        queryFn: () => fetchTemplates(categoria),
    })
}