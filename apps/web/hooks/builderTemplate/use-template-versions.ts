import { useQuery } from "@tanstack/react-query"
import { TemplateVersion } from "@/types/builderTemplate/template-version"

async function fetchTemplateVersions(templateId: string) {
    const res = await fetch(`/api/templates/${templateId}/versions`)
    if (!res.ok) throw new Error("Error al cargar versiones")
    return res.json() as Promise<{ items: TemplateVersion[] }>
}

export function useTemplateVersions(templateId: string) {
    return useQuery({
        queryKey: ["templates", templateId, "versions"],
        queryFn: () => fetchTemplateVersions(templateId),
        enabled: Boolean(templateId),
    })
}