import { TextNode } from "@/types/builderTemplate/template-node"
import NodeWrapper from "../node-wrapper"
import { nodeStyleToCss } from "@/lib/builderTemplate/template-node-css"

interface TextRendererProps {
    node: TextNode
}

export default function TextRenderer({ node }: TextRendererProps) {
    return (
        <NodeWrapper node={node}>
            <p
                style={nodeStyleToCss(node.style)}
                className="whitespace-pre-wrap"
            >
                {node.props.value || <span className="text-muted-foreground/40 italic">Texto vacío</span>}
            </p>
        </NodeWrapper>
    )
}