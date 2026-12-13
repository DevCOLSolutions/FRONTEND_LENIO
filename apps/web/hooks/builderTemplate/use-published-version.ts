import { useQuery } from "@tanstack/react-query"
import { TemplateVersion } from "@/types/builderTemplate/template-version"
import { apiClient, ApiError } from "@/lib/api"

async function fetchPublishedVersion(templateId: string) {
    try {
        return await apiClient.get<TemplateVersion>(`/templates/${templateId}/versions/published`)
    } catch (err) {
        if (err instanceof ApiError && err.isNotFound) {
            return null
        }
        throw err
    }
}

export function usePublishedVersion(templateId: string) {
    return useQuery({
        queryKey: ["templates", templateId, "versions", "published"],
        queryFn: () => fetchPublishedVersion(templateId),
        enabled: Boolean(templateId),
    })
}