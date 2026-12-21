import { invalidateRepositoryViews } from "@/lib/repository/invalidate-repository"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ApiError } from "@/lib/api"
import { documentApi } from "@/lib/builderTemplate/document-api"

/** Elimina el documento. Si ya tiene planeaciones el backend responde 409 y hay que archivarlo. */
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

/**
 * Elimina el documento; si ya tiene planeaciones (409) lo archiva en su lugar para no romperlas.
 * Devuelve qué pasó, para avisarle a la persona.
 */
export function useRemoveOrArchiveTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (nanoId: string): Promise<"deleted" | "archived"> => {
            try {
                await documentApi.remove(nanoId)
                return "deleted"
            } catch (error) {
                if (error instanceof ApiError && error.status === 409) {
                    await documentApi.archive(nanoId)
                    return "archived"
                }
                throw error
            }
        },
        onSuccess: (_, nanoId) => {
            queryClient.invalidateQueries({ queryKey: ["templates", "list"] })
            invalidateRepositoryViews(queryClient)
            queryClient.removeQueries({ queryKey: ["templates", nanoId] })
        },
    })
}
