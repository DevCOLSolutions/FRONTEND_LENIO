import { DividerNode } from "@/types/builderTemplate/template-node"

interface DividerRendererProps {
    node: DividerNode
}

export default function DividerRenderer({ node }: DividerRendererProps) {
    const { color, thickness, marginTop, marginBottom } = node.props

    return (
        <div
            style={{
                marginTop: marginTop ? `${marginTop}mm` : 0,
                marginBottom: marginBottom ? `${marginBottom}mm` : 0,
                borderTopWidth: `${thickness ?? 1}px`,
                borderTopColor: color ?? "rgba(0,0,0,0.15)",
                borderTopStyle: "solid",
            }}
        />
    )
}