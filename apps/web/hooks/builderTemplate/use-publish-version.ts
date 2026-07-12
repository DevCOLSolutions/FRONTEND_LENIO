import { useMutation, useQueryClient } from "@tanstack/react-query"
import { TemplateVersion } from "@/types/builderTemplate/template-version"

export function usePublishVersion(templateId: string) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (versionId: string) => {
            const res = await fetch(
                `/api/templates/${templateId}/versions/${versionId}/publish`,
                {
                    method: "POST",
                }
            )

            if (!res.ok) {
                throw new Error("Error al publicar la versión")
            }

            return res.json() as Promise<TemplateVersion>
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