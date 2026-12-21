import { usePreviewNode } from "./use-preview-node"
import type { RepoNode } from "@/types/RepoNode"
import { useMarkOpened } from "./use-sharing"

/**
 * Abre un nodo del repositorio: entra a la carpeta o muestra la vista previa del archivo,
 * y lo anota en Recientes. Una sola vez para la lista y la cuadrícula.
 */
export function useOpenNode(onOpenFolder: (folder: RepoNode) => void) {
    const previewNode = usePreviewNode()
    const markOpened = useMarkOpened()

    return (node: RepoNode) => {
        markOpened.mutate(node.publicId || node.id)
        if (node.type === "folder") {
            onOpenFolder(node)
            return
        }
        previewNode(node)
    }
}
