"use client"

import { ImageNode } from "@/types/builderTemplate/template-node"
import { ImageIcon, ImageOff } from "lucide-react"
import { useImageUrl } from "@/hooks/builderTemplate/use-image-url"

interface ImageRendererProps {
    node: ImageNode
}

const OBJECT_FIT: Record<string, string> = {
    contain: "contain",
    cover: "cover",
    stretch: "fill",
}

export default function ImageRenderer({ node }: ImageRendererProps) {
    const { fuente, ajuste, align, mantenerProporcion } = node.props
    const image = useImageUrl(node.props)

    const justify = align === "center" ? "justify-center" : align === "right" ? "justify-end" : "justify-start"

    return (
        <div className={`flex ${justify} h-full`}>
            {image.status === "ready" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={image.url}
                    alt=""
                    className="max-h-full max-w-full"
                    style={{
                        objectFit: OBJECT_FIT[ajuste] as React.CSSProperties["objectFit"],
                        aspectRatio: mantenerProporcion ? "auto" : undefined,
                    }}
                />
            ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 w-full h-full border border-dashed border-muted-foreground/30 rounded bg-muted/30">
                    {image.status === "missing" ? <ImageOff className="size-5 text-muted-foreground/40" /> : <ImageIcon className="size-5 text-muted-foreground/40" />}
                    <span className="text-[10px] text-muted-foreground/50">
                        {image.status === "missing" ? "Imagen no disponible" : image.status === "loading" ? "Cargando imagen…" : fuente === "escudo" ? "Escudo del colegio" : "Sin imagen"}
                    </span>
                </div>
            )}
        </div>
    )
}