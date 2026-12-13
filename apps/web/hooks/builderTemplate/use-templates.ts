import { useQuery } from "@tanstack/react-query"
import { Template } from "@/types/builderTemplate/template"
import { apiClient } from "@/lib/api"

export interface TemplateListItem extends Template {
    tienePublicada: boolean
    tieneBorradorPendiente: boolean
}

export function useTemplates(categoria?: string) {
    return useQuery({
        queryKey: ["templates", { categoria }],
        queryFn: () =>
            apiClient.get<{ items: TemplateListItem[] }>("/templates", {
                params: { categoria },
            }),
    })
}