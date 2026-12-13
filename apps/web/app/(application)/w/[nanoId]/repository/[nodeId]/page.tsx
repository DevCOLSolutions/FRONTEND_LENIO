import RepositoryContainer from "@/components/application/repository/repository-container"
import { Metadata } from "next"

export const metadata: Metadata = {
    title: "Repositorio",
}

export default async function RepositoryNodePage({
    params,
}: {
    params: Promise<{ nanoId: string; nodeId: string }>
}) {
    const { nodeId } = await params
    return <RepositoryContainer initialFolderId={nodeId} />
}
