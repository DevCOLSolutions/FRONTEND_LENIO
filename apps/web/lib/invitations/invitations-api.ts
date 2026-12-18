import { apiClient } from "@/lib/api"
import { normalizeWorkspaces } from "@/lib/normalize-workspaces"
import type { InvitationPreview } from "@/types/invitation"
import type { Workspace } from "@/types/workspace"

export const invitationsApi = {
    /** Pública: se puede consultar sin haber iniciado sesión. */
    preview(token: string): Promise<InvitationPreview> {
        return apiClient.get<InvitationPreview>(`/workspaces/invitations/${encodeURIComponent(token)}/preview`)
    },

    /**
     * Acepta la invitación con la sesión actual.
     * `linkEmail` vincula el correo invitado a la cuenta; solo hace falta si la cuenta usa otro correo.
     */
    async accept(token: string, linkEmail: boolean): Promise<Workspace> {
        const workspace = await apiClient.post<Workspace>(
            `/workspaces/invitations/${encodeURIComponent(token)}/accept`,
            undefined,
            { params: { linkEmail } }
        )
        const [normalized] = normalizeWorkspaces([workspace])
        return normalized ?? workspace
    },
}
