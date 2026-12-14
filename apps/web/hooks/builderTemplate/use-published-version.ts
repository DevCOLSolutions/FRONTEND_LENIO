import { useQuery } from "@tanstack/react-query"
import { ApiError } from "@/lib/api"
import { documentApi } from "@/lib/builderTemplate/document-api"

async function fetchPublishedVersion(templateId: string) {
    try {
        return await documentApi.published(templateId)
    } catch (err) {
        if (err instanceof ApiError && err.isNotFound) return null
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
