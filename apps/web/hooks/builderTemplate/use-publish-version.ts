import { useMutation, useQueryClient } from "@tanstack/react-query"
import { TemplateVersion } from "@/types/builderTemplate/template-version"
import { apiClient } from "@/lib/api"
import { TemplateStorageService } from "@/lib/builderTemplate/template-storage-service"

export function usePublishVersion(templateId: string) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (versionId: string) => {
            const published = TemplateStorageService.publishVersion(templateId, versionId)
            try {
                await apiClient.post<TemplateVersion>(`/templates/${templateId}/versions/${versionId}/publish`)
            } catch {
                // Silently fallback to local publication
            }
            return published
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["templates", templateId, "versions"],
            })

            queryClient.invalidateQueries({
                queryKey: ["templates"],
            })
        },
    })
}