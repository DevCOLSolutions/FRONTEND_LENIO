import { PageBreakNode } from "@/types/builderTemplate/template-node"
import { FileText } from "lucide-react"

interface PageBreakRendererProps {
    node: PageBreakNode
}

export default function PageBreakRenderer(_props: PageBreakRendererProps) {
    return (
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground/60">
            <div className="flex-1 border-t border-dashed border-muted-foreground/30" />
            <FileText className="size-3" />
            <span>Salto de página</span>
            <div className="flex-1 border-t border-dashed border-muted-foreground/30" />
        </div>
    )
}