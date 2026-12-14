import { useQuery } from "@tanstack/react-query"
import { documentApi } from "@/lib/builderTemplate/document-api"

export function useTemplateVersions(templateId: string) {
    return useQuery({
        queryKey: ["templates", templateId, "versions"],
        queryFn: async () => ({ items: await documentApi.versions(templateId) }),
        enabled: Boolean(templateId),
    })
}
