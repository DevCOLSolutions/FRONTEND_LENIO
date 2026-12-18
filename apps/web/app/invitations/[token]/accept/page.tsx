import { Metadata } from "next"
import { InvitationScreen } from "@/components/invitations/invitation-screen"

export const metadata: Metadata = {
    title: "Invitación | Lenio",
}

export default async function InvitationAcceptPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params
    return <InvitationScreen token={token} />
}
