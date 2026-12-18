import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { invitationsApi } from "@/lib/invitations/invitations-api"
import { queryKeys } from "@/lib/query-keys"

/** Vista previa de la invitación. No reintenta: un enlace inválido no se arregla solo. */
export function useInvitationPreview(token: string) {
    return useQuery({
        queryKey: ["workspace-invitation-preview", token] as const,
        queryFn: () => invitationsApi.preview(token),
        retry: false,
        staleTime: 1000 * 60,
    })
}

export function useAcceptInvitation(token: string) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (linkEmail: boolean) => invitationsApi.accept(token, linkEmail),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.workspaces.all() })
            queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() })
            queryClient.removeQueries({ queryKey: ["workspace-invitation-preview", token] })
        },
    })
}
