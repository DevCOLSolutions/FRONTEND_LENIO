import { QrNode } from "@/types/builderTemplate/template-node"
import { QrCode } from "lucide-react"

interface QrRendererProps {
    node: QrNode
}

export default function QrRenderer({ node }: QrRendererProps) {
    const { value, size } = node.props

    return (
        <div className="flex items-center justify-center h-full">
            <div
                className="flex flex-col items-center justify-center gap-1 border border-dashed border-muted-foreground/30 rounded bg-muted/30"
                style={{ width: size, height: size }}
            >
                <QrCode className="size-6 text-muted-foreground/40" />
                <span className="text-[9px] text-muted-foreground/50 px-1 text-center truncate max-w-full">
                    {value || "Sin valor"}
                </span>
            </div>
        </div>
    )
}