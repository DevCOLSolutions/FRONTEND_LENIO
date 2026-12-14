import { useQuery } from "@tanstack/react-query"
import { documentApi } from "@/lib/builderTemplate/document-api"

export function useTemplate(nanoId: string) {
    return useQuery({
        queryKey: ["templates", nanoId],
        queryFn: () => documentApi.get(nanoId),
        enabled: Boolean(nanoId),
    })
}
