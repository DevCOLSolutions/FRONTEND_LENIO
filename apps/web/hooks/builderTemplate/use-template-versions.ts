import { useQuery } from "@tanstack/react-query"
import { TemplateVersion } from "@/types/builderTemplate/template-version"
import { apiClient } from "@/lib/api"
import { TemplateStorageService } from "@/lib/builderTemplate/template-storage-service"

export function useTemplateVersions(templateId: string) {
    return useQuery({
        queryKey: ["templates", templateId, "versions"],
        queryFn: async () => {
            const localVersions = TemplateStorageService.getVersions(templateId)
            if (localVersions && localVersions.length > 0) {
                return { items: localVersions }
            }

            try {
                return await apiClient.get<{ items: TemplateVersion[] }>(`/templates/${templateId}/versions`)
            } catch (err) {
                return { items: localVersions || [] }
            }
        },
        enabled: Boolean(templateId),
    })
}