import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"

export function useDeleteTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (nanoId: string) =>
            apiClient.delete<{ success: boolean }>(`/templates/${nanoId}`),
        onSuccess: (_, nanoId) => {
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            queryClient.removeQueries({ queryKey: ["templates", nanoId] })
        },
    })
}