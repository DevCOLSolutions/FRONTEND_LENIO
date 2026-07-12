// components/application/builderTemplate/renderer/node-wrapper.tsx
"use client"

import { TemplateNode } from "@/types/builderTemplate/template-node"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { layoutToGridStyle } from "@/lib/builderTemplate/template-node-css"
import { cn } from "@workspace/ui/lib/utils"

interface NodeWrapperProps {
    node: TemplateNode
    children: React.ReactNode
}

export default function NodeWrapper({ node, children }: NodeWrapperProps) {
    const selectedNodeId = useTemplateBuilderStore((s) => s.selectedNodeId)
    const seleccionarNodo = useTemplateBuilderStore((s) => s.seleccionarNodo)
    const isSelected = selectedNodeId === node.id

    return (
        <div
            style={layoutToGridStyle(node.layout)}
            onClick={(e) => {
                e.stopPropagation()
                seleccionarNodo(node.id)
            }}
            className={cn(
                "relative outline-1 outline-offset-1 outline-transparent hover:outline-primary cursor-pointer",
                isSelected && "outline-primary outline-2"
            )}
        >
            {children}
        </div>
    )
}   