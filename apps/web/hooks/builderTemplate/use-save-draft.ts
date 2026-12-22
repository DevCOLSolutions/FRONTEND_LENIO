import { invalidateRepositoryViews } from "@/lib/repository/invalidate-repository"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { TemplateVariable } from "@/types/builderTemplate/template-variable"
import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { documentApi } from "@/lib/builderTemplate/document-api"

interface SaveDraftInput {
    templateId: string
    root: TemplateNode
    canvas: TemplateCanvas
    variables: TemplateVariable[]
    /** Si es true, además de guardar el borrador lo publica. */
    publish?: boolean
}

export function useSaveDraft() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ templateId, root, canvas, variables, publish }: SaveDraftInput) => {
            const draft = await documentApi.saveDraft(templateId, root, canvas, variables)
            return publish ? documentApi.publish(templateId, draft.id) : draft
        },
        onSuccess: (_, { templateId }) => {
            queryClient.invalidateQueries({ queryKey: ["templates", templateId, "versions"] })
            queryClient.invalidateQueries({ queryKey: ["templates", templateId] })
            queryClient.invalidateQueries({ queryKey: ["templates", "list"] })
            invalidateRepositoryViews(queryClient)
            queryClient.invalidateQueries({ queryKey: ["planning"] })
        },
    })
}
