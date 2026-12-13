import { useMutation, useQueryClient } from "@tanstack/react-query"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { TemplateVariable } from "@/types/builderTemplate/template-variable"
import { TemplateVersion } from "@/types/builderTemplate/template-version"
import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { apiClient } from "@/lib/api"
import { TemplateStorageService } from "@/lib/builderTemplate/template-storage-service"

interface SaveDraftInput {
    templateId: string
    root: TemplateNode
    canvas: TemplateCanvas
    variables: TemplateVariable[]
}

export function useSaveDraft() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ templateId, root, canvas, variables }: SaveDraftInput) => {
            const saved = TemplateStorageService.saveDraft(templateId, root, canvas, variables)
            try {
                await apiClient.put<TemplateVersion>(`/templates/${templateId}/versions/draft`, {
                    root,
                    canvas,
                    variables,
                })
            } catch {
                // Silently fallback to local version in frontend-first mode
            }
            return saved
        },
        onSuccess: (_, { templateId }) => {
            queryClient.invalidateQueries({ queryKey: ["templates", templateId, "versions"] })
            queryClient.invalidateQueries({ queryKey: ["templates"] })
        },
    })
}