import { Metadata } from "next"
import { AcceptShareLink } from "@/components/application/repository/accept-share-link"

export const metadata: Metadata = {
    title: "Enlace compartido | Repositorio",
}

export default async function SharedLinkPage({ params }: { params: Promise<{ nanoId: string; token: string }> }) {
    const { token } = await params
    return <AcceptShareLink token={token} />
}
