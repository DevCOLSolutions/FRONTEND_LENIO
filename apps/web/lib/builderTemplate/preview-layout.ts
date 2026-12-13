import { TemplateNode } from "@/types/builderTemplate/template-node"
import { actualizarNodo } from "@/lib/builderTemplate/template-tree"

interface BuildPreviewLayoutOptions {
    root: TemplateNode
    nodeId: string

    row: number
    column: number
}

export function buildPreviewLayout({
    root,
    nodeId,
    row,
    column,
}: BuildPreviewLayoutOptions): TemplateNode {

    return actualizarNodo(
        structuredClone(root),
        nodeId,
        (node) => ({
            ...node,

            placement: {
                ...node.placement,

                row,
                column,
            },
        })
    )

}