
import { TitleNode } from "@/types/builderTemplate/template-node"
import NodeWrapper from "../node-wrapper"
import { nodeStyleToCss } from "@/lib/builderTemplate/template-node-css"

interface TitleRendererProps {
    node: TitleNode
}

const TAG_POR_NIVEL = { 1: "h1", 2: "h2", 3: "h3" } as const

export default function TitleRenderer({ node }: TitleRendererProps) {
    const Tag = TAG_POR_NIVEL[node.props.level]

    return (
        <NodeWrapper node={node}>
            <Tag style={nodeStyleToCss(node.style)}>
                {node.props.value || <span className="text-muted-foreground/40 italic">Título vacío</span>}
            </Tag>
        </NodeWrapper>
    )
}