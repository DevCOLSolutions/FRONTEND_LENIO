import { useQuery } from "@tanstack/react-query"
import { TemplateVersion } from "@/types/builderTemplate/template-version"

async function fetchPublishedVersion(templateId: string) {
    const res = await fetch(`/api/templates/${templateId}/versions/published`)
    if (res.status === 404) return null
    if (!res.ok) throw new Error("Error al cargar la versión publicada")
    return res.json() as Promise<TemplateVersion>
}

export function usePublishedVersion(templateId: string) {
    return useQuery({
        queryKey: ["templates", templateId, "versions", "published"],
        queryFn: () => fetchPublishedVersion(templateId),
        enabled: Boolean(templateId),
    })
}