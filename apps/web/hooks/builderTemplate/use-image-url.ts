import { useQuery } from "@tanstack/react-query"
import { ApiError } from "@/lib/api"
import { galleryApi } from "@/lib/builderTemplate/gallery-api"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { ImageProps } from "@/types/builderTemplate/node/template-node-props"

export type ResolvedImage =
    | { status: "empty" }
    | { status: "loading" }
    | { status: "missing" }
    | { status: "ready"; url: string }

/**
 * La dirección con la que se dibuja un bloque Imagen. Las de la galería se piden al servidor
 * (la URL firmada caduca en una hora, por eso el documento guarda el id); las externas y las
 * incrustadas de documentos antiguos se usan tal cual, y el escudo sale de los datos del colegio.
 */
export function useImageUrl(props: Pick<ImageProps, "fuente" | "galleryImageId" | "src">): ResolvedImage {
    const shield = useWorkspaceStore((s) => s.active?.logoUrl)
    const isShield = props.fuente === "escudo"
    const id = isShield ? undefined : props.galleryImageId
    const query = useQuery({
        queryKey: ["gallery", "file-url", id],
        queryFn: () => galleryApi.fileUrl(id!),
        enabled: Boolean(id),
        staleTime: 40 * 60 * 1000,
        retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 2,
    })

    if (isShield) return shield ? { status: "ready", url: shield } : { status: "empty" }
    if (!id) return props.src ? { status: "ready", url: props.src } : { status: "empty" }
    if (query.isError) return { status: "missing" }
    if (!query.data) return { status: "loading" }
    return { status: "ready", url: query.data.url }
}
