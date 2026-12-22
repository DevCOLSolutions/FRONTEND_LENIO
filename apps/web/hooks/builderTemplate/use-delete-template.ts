import { invalidateRepositoryViews } from "@/lib/repository/invalidate-repository"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { documentApi } from "@/lib/builderTemplate/document-api"

/** Elimina el documento. Si ya tiene planeaciones el backend responde 409: se avisa y se ofrece archivarlo. */
export function useDeleteTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (nanoId: string) => documentApi.remove(nanoId),
        onSuccess: (_, nanoId) => {
            queryClient.invalidateQueries({ queryKey: ["templates", "list"] })
            invalidateRepositoryViews(queryClient)
            queryClient.removeQueries({ queryKey: ["templates", nanoId] })
        },
    })
}

export function useArchiveTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (nanoId: string) => documentApi.archive(nanoId),
        onSuccess: (_, nanoId) => {
            queryClient.invalidateQueries({ queryKey: ["templates", "list"] })
            invalidateRepositoryViews(queryClient)
            queryClient.removeQueries({ queryKey: ["templates", nanoId] })
        },
    })
}

export function useUnarchiveTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (nanoId: string) => documentApi.unarchive(nanoId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            invalidateRepositoryViews(queryClient)
            queryClient.invalidateQueries({ queryKey: ["planning"] })
        },
    })
}
