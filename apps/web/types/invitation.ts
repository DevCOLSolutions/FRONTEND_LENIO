/** Vista previa pública de una invitación a un espacio (GET /workspaces/invitations/{token}/preview). */
export interface InvitationPreview {
    token: string
    /** Correo al que se envió la invitación. */
    email: string
    workspaceName: string
    workspaceType: string
    inviterName: string
    inviterRole: string
    roleOffered: string
    expiresAtUtc: string
    isExpired: boolean
    isPending: boolean
}
