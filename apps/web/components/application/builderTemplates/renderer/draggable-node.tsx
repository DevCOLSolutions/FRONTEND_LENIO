"use client"

import { useRef } from "react"
import { useDraggable } from "@dnd-kit/core"
import { CSS } from "@dnd-kit/utilities"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { TextAlign } from "@/types/builderTemplate/node/template-style"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { nodeToGridStyle, nodeStyleToCss, hasCustomBorder } from "@/lib/builderTemplate/template-node-css"
import { cn } from "@workspace/ui/lib/utils"
import TemplateRenderer from "./template-renderer"
import { useIsPreview } from "./preview-context"
import ResizeHandles from "./resize-handles"
import { GripVertical } from "lucide-react"

interface DraggableNodeProps {
  node: TemplateNode
}

function InteractiveNode({ node }: DraggableNodeProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: node.id,
  })

  const divRef = useRef<HTMLDivElement>(null)
  const setCombinedRef = (el: HTMLDivElement | null) => {
    divRef.current = el
    setNodeRef(el)
  }

  const selectedNodeId = useTemplateBuilderStore((s) => s.selectedNodeId)
  const seleccionarNodo = useTemplateBuilderStore((s) => s.seleccionarNodo)
  const zoom = useTemplateBuilderStore((s) => s.zoom)
  const isSelected = selectedNodeId === node.id

  const adjustedTransform = transform
    ? { x: transform.x / zoom, y: transform.y / zoom, scaleX: transform.scaleX, scaleY: transform.scaleY }
    : transform

  const isSection = node.type === "section"
  const isTextNode = node.type === "text"
  const hasCustom = hasCustomBorder(node.style)
  const nodeCss = nodeStyleToCss(node.style)

  const verticalAlign =
    node.style.verticalAlign || (node.props as Record<string, unknown>)?.verticalAlign || "top"
  const align = (node.style.align ||
    (node.props as Record<string, unknown>)?.align ||
    "left") as TextAlign

  return (
    <div
      ref={setCombinedRef}
      style={{
        ...nodeToGridStyle(node),
        ...nodeCss,
        transform: CSS.Translate.toString(adjustedTransform),
        opacity: isDragging ? 0.35 : 1,
      }}
      onClick={(e) => {
        e.stopPropagation()
        seleccionarNodo(node.id)
      }}
      className={cn(
        "group relative transition-all box-border w-full h-full min-h-0 flex flex-col",
        // For text nodes, use text cursor; for others, pointer
        isTextNode ? "cursor-text" : "cursor-pointer",
        !isSection &&
          !hasCustom &&
          "hover:outline hover:outline-1 hover:outline-primary/40 rounded-sm p-1",
        !isSection && hasCustom && "p-1",
        isSelected && !isSection && "ring-2 ring-primary ring-offset-1 z-20 shadow-xs",
        isSelected && isSection && "z-20",
        isDragging && "z-30 shadow-md opacity-40"
      )}
      // ONLY spread dnd attributes (aria roles) - NOT listeners for text nodes
      // This prevents the drag pointer events from conflicting with text selection
      {...attributes}
      {...(!isTextNode ? listeners : {})}
    >
      {/* Dedicated drag handle for text nodes - avoids conflicting with text selection */}
      {isTextNode && !isSection && (
        <div
          className="absolute top-0.5 right-0.5 z-30 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing touch-none"
          title="Arrastrar bloque"
          {...listeners}
        >
          <div className="flex items-center justify-center w-5 h-5 rounded bg-slate-800/70 text-white shadow">
            <GripVertical className="size-3" />
          </div>
        </div>
      )}

      <div
        className="w-full h-full flex flex-col flex-1 min-h-0"
        style={{
          justifyContent:
            verticalAlign === "bottom"
              ? "flex-end"
              : verticalAlign === "middle"
              ? "center"
              : "flex-start",
          textAlign: align,
        }}
      >
        <TemplateRenderer
          node={node}
          renderChild={(child) => <DraggableNode key={child.id} node={child} />}
        />
      </div>

      {/* Manijas de redimensionamiento interactivas (ancho y alto) */}
      {!isDragging && (
        <ResizeHandles
          node={node}
          targetRef={divRef}
          isSelected={isSelected}
        />
      )}
    </div>
  )
}

export default function DraggableNode({ node }: DraggableNodeProps) {
  const isPreview = useIsPreview()
  const isSection = node.type === "section"
  const hasCustom = hasCustomBorder(node.style)
  const nodeCss = nodeStyleToCss(node.style)

  const verticalAlign =
    node.style.verticalAlign || (node.props as Record<string, unknown>)?.verticalAlign || "top"
  const align = (node.style.align ||
    (node.props as Record<string, unknown>)?.align ||
    "left") as TextAlign

  if (isPreview) {
    return (
      <div
        style={{
          ...nodeToGridStyle(node),
          ...nodeCss,
        }}
        className={cn(
          "relative box-border w-full h-full min-h-0 flex flex-col",
          !isSection && hasCustom && "p-1.5"
        )}
      >
        <div
          className="w-full h-full flex flex-col flex-1 min-h-0"
          style={{
            justifyContent:
              verticalAlign === "bottom"
                ? "flex-end"
                : verticalAlign === "middle"
                ? "center"
                : "flex-start",
            textAlign: align,
          }}
        >
          <TemplateRenderer
          node={node}
          renderChild={(child) => <DraggableNode key={child.id} node={child} />}
        />
        </div>
      </div>
    )
  }

  return <InteractiveNode node={node} />
}
