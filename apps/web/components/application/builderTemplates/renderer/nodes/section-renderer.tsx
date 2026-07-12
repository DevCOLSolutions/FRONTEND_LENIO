import { SectionNode } from "@/types/builderTemplate/template-node"
import TemplateRenderer from "../template-renderer"
import NodeWrapper from "../node-wrapper"
import { nodeStyleToCss } from "@/lib/builderTemplate/template-node-css"

interface SectionRendererProps {
    node: SectionNode
}

export default function SectionRenderer({ node }: SectionRendererProps) {
    const columns = node.props.columns ?? 12

    return (
        <NodeWrapper node={node}>
            <div
                style={{
                    ...nodeStyleToCss(node.style),
                    display: "grid",
                    gridTemplateColumns: `repeat(${columns}, 1fr)`,
                    gap: node.props.gap ? `${node.props.gap}mm` : undefined,
                }}
                className="min-h-[16px] border"
            >
                {node.children.length === 0 ? (
                    <div className="col-span-full text-[10px] text-muted-foreground/50 italic py-1">
                        Sección vacía
                    </div>
                ) : (
                    node.children.map((child) => <TemplateRenderer key={child.id} node={child} />)
                )}
            </div>
        </NodeWrapper>
    )
}