import { useCallback } from "react"
import { useQuery } from "@tanstack/react-query"
import { galleryApi } from "@/lib/builderTemplate/gallery-api"
import type { RepoNode } from "@/types/RepoNode"

/**
 * La carpeta Galería de Lenio Lab es fija: no se elimina, renombra ni mueve.
 * Devuelve una función que dice si un nodo del repositorio es esa carpeta.
 */
export function useIsGalleryFolder() {
    const { data } = useQuery({
        queryKey: ["gallery", "folder"],
        queryFn: () => galleryApi.folder(),
        staleTime: Infinity,
    })
    const galleryId = data?.publicId
    return useCallback(
        (node: Pick<RepoNode, "type" | "publicId" | "id"> | null | undefined) =>
            Boolean(galleryId && node && node.type === "folder" && (node.publicId || node.id) === galleryId),
        [galleryId]
    )
}
