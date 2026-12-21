import { useParams, useRouter } from "next/navigation"
import { useModalStore } from "@/store/modal-store"
import type { RepoNode } from "@/types/RepoNode"

/** "Vista previa" de un archivo; un documento de Lenio Lab se abre en el lienzo. */
export function usePreviewNode() {
    const openModal = useModalStore((state) => state.open)
    const router = useRouter()
    const { nanoId } = useParams<{ nanoId?: string }>()

    return (node: RepoNode) => {
        if (node.documentTemplateId && nanoId) {
            router.push(`/w/${nanoId}/lab/${node.documentTemplateId}`)
            return
        }
        const isPdf = node.mimeType === "application/pdf" || node.name?.toLowerCase().endsWith(".pdf")
        openModal(isPdf ? "preview-pdf" : "preview-file", {
            node,
            resourceId: node.publicId || node.id,
            resourceName: node.name,
            mimeType: node.mimeType || undefined,
            sizeInBytes: node.sizeInBytes || node.size || undefined,
        })
    }
}
