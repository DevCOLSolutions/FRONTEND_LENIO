"use client"

import { TemplateNode } from "@/types/builderTemplate/template-node"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { nodeToGridStyle } from "@/lib/builderTemplate/template-node-css"
import { cn } from "@workspace/ui/lib/utils"
import { useDropContext } from "./drag-context"
import TemplateRenderer from "./template-renderer"

interface RootNodeWrapperProps {
    node: TemplateNode
}

export default function RootNodeWrapper({ node }: RootNodeWrapperProps) {
    const selectedNodeId = useTemplateBuilderStore((s) => s.selectedNodeId)
    const seleccionarNodo = useTemplateBuilderStore((s) => s.seleccionarNodo)
    const isSelected = selectedNodeId === node.id
    const { dropState } = useDropContext()

    const isDragging = dropState.activeId !== null
    const requiredRowSpan = dropState.requiredRowSpan
    const effectiveRowSpan = requiredRowSpan ?? node.placement.rowSpan
    const gridStyle = nodeToGridStyle(node)
    gridStyle.gridRowEnd = `span ${effectiveRowSpan}`

    return (
        <div
            style={gridStyle}
            onClick={(e) => {
                e.stopPropagation()
                seleccionarNodo(node.id)
            }}
            className={cn(
                "relative outline-1 outline-offset-1 outline-transparent hover:outline-primary/30 cursor-pointer",
                isDragging ? "overflow-visible" : "overflow-hidden",
                isSelected && "border-1 border-primary"
            )}
        >
            <TemplateRenderer node={node} />
        </div>
    )
}