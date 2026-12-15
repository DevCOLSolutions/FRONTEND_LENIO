import { useModalStore } from "@/store/modal-store"
import type { RepoNode } from "@/types/RepoNode"
import { useMarkOpened } from "./use-sharing"

/**
 * Abre un nodo del repositorio: entra a la carpeta o muestra la vista previa del archivo,
 * y lo anota en Recientes. Una sola vez para la lista y la cuadrícula.
 */
export function useOpenNode(onOpenFolder: (folder: RepoNode) => void) {
    const openModal = useModalStore((state) => state.open)
    const markOpened = useMarkOpened()

    return (node: RepoNode) => {
        markOpened.mutate(node.publicId || node.id)
        if (node.type === "folder") {
            onOpenFolder(node)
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
