import { useMutation, useQueryClient } from "@tanstack/react-query"

async function deleteTemplate(nanoId: string) {
    const res = await fetch(`/api/templates/${nanoId}`, { method: "DELETE" })
    if (!res.ok) throw new Error("Error al eliminar el formato")
    return res.json() as Promise<{ success: boolean }>
}

export function useDeleteTemplate() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: deleteTemplate,
        onSuccess: (_, nanoId) => {
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            queryClient.removeQueries({ queryKey: ["templates", nanoId] })
        },
    })
}