import { invalidateRepositoryViews } from "@/lib/repository/invalidate-repository"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { documentApi } from "@/lib/builderTemplate/document-api"

export function useDuplicateTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (nanoId: string) => documentApi.duplicate(nanoId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["templates", "list"] })
            invalidateRepositoryViews(queryClient)
        },
    })
}
