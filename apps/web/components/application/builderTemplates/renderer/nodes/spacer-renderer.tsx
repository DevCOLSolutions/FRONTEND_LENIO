import { SpacerNode } from "@/types/builderTemplate/template-node"

interface SpacerRendererProps {
    node: SpacerNode
}

export default function SpacerRenderer({ node }: SpacerRendererProps) {
    return (
        <div
            style={{ height: `${node.props.height}mm`, width: node.props.width ? `${node.props.width}mm` : undefined }}
            className="border border-dashed border-muted-foreground/15 rounded-sm"
        />
    )
}