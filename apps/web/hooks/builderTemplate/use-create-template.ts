import { invalidateRepositoryViews } from "@/lib/repository/invalidate-repository"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { documentApi, type CreateDocumentInput } from "@/lib/builderTemplate/document-api"

export function useCreateTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (input: CreateDocumentInput) => documentApi.create(input),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["templates", "list"] })
            invalidateRepositoryViews(queryClient)
        },
    })
}
