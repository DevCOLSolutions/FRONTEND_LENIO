import { useMutation, useQueryClient } from "@tanstack/react-query"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { TemplatePage } from "@/types/builderTemplate/template-page"
import { TemplateVariable } from "@/types/builderTemplate/template-variable"
import { TemplateVersion } from "@/types/builderTemplate/template-version"

interface SaveDraftInput {
    templateId: string
    root: TemplateNode
    page: TemplatePage
    variables: TemplateVariable[]
}

async function saveDraft({ templateId, root, page, variables }: SaveDraftInput) {
    const res = await fetch(`/api/templates/${templateId}/versions/draft`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ root, page, variables }),
    })
    if (!res.ok) throw new Error("Error al guardar el borrador")
    return res.json() as Promise<TemplateVersion>
}

export function useSaveDraft() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: saveDraft,
        onSuccess: (_, { templateId }) => {
            queryClient.invalidateQueries({ queryKey: ["templates", templateId, "versions"] })
        },
    })
}