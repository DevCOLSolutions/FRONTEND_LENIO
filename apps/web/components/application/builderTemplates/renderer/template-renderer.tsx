"use client"

import { TemplateNode } from "@/types/builderTemplate/template-node"
import SectionRenderer from "./nodes/section-renderer"
import TextRenderer from "./nodes/text-renderer"
import TitleRenderer from "./nodes/title-renderer"


interface TemplateRendererProps {
    node: TemplateNode
}

export default function TemplateRenderer({ node }: TemplateRendererProps) {
    switch (node.type) {
        case "section":
            return <SectionRenderer node={node} />
        case "text":
            return <TextRenderer node={node} />
        case "title":
            return <TitleRenderer node={node} />
        default:
            // Los 12 tipos restantes llegan en la Fase 8
            return <UnimplementedNode node={node} />
    }
}

function UnimplementedNode({ node }: { node: TemplateNode }) {
    return (
        <div className="border border-dashed border-muted-foreground/30 rounded p-2 text-xs text-muted-foreground bg-muted/50">
            [{node.type}] — pendiente
        </div>
    )
}