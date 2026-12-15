import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { sharingApi } from "@/lib/repository/sharing-api"

const SHARED_KEY = ["repository-shared-with-me"] as const
const RECENT_KEY = ["repository-recent"] as const

/** Lo que otras personas compartieron conmigo. */
export function useSharedWithMe(enabled = true) {
    return useQuery({ queryKey: SHARED_KEY, queryFn: () => sharingApi.sharedWithMe(), enabled })
}

/** Archivos y carpetas que abrí hace poco. */
export function useRecentNodes() {
    return useQuery({ queryKey: RECENT_KEY, queryFn: () => sharingApi.recent(4), staleTime: 30_000 })
}

/** Anota la apertura de un archivo o carpeta; si falla no estorba, solo no aparece en Recientes. */
export function useMarkOpened() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (nodeId: string) => sharingApi.markOpened(nodeId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: RECENT_KEY }),
    })
}

export function useShareWithEmail() {
    return useMutation({ mutationFn: ({ nodeId, email }: { nodeId: string; email: string }) => sharingApi.shareWithEmail(nodeId, email) })
}

export function useShareLink() {
    return useMutation({ mutationFn: (nodeId: string) => sharingApi.shareLink(nodeId) })
}
