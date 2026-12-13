import { ImageNode } from "@/types/builderTemplate/template-node"
import { ImageIcon } from "lucide-react"

interface ImageRendererProps {
    node: ImageNode
}

const OBJECT_FIT: Record<string, string> = {
    contain: "contain",
    cover: "cover",
    stretch: "fill",
}

export default function ImageRenderer({ node }: ImageRendererProps) {
    const { src, ajuste, align, mantenerProporcion } = node.props

    const justify = align === "center" ? "justify-center" : align === "right" ? "justify-end" : "justify-start"

    return (
        <div className={`flex ${justify} h-full`}>
            {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={src}
                    alt=""
                    className="max-h-full max-w-full"
                    style={{
                        objectFit: OBJECT_FIT[ajuste] as React.CSSProperties["objectFit"],
                        aspectRatio: mantenerProporcion ? "auto" : undefined,
                    }}
                />
            ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 w-full h-full border border-dashed border-muted-foreground/30 rounded bg-muted/30">
                    <ImageIcon className="size-5 text-muted-foreground/40" />
                    <span className="text-[10px] text-muted-foreground/50">Sin imagen</span>
                </div>
            )}
        </div>
    )
}