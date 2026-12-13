"use client"

import type { ReactNode } from "react"
import { useDroppable } from "@dnd-kit/core"
import { SectionNode, TemplateNode } from "@/types/builderTemplate/template-node"
import { nodeStyleToCss } from "@/lib/builderTemplate/template-node-css"
import { useDropContext } from "../drag-context"
import { useIsPreview } from "../preview-context"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { Plus, FolderKanban, BookmarkPlus } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface SectionRendererProps {
  node: SectionNode
  renderChild: (child: TemplateNode) => ReactNode
}

function DroppableSection({ node, renderChild }: SectionRendererProps) {
  const { setNodeRef } = useDroppable({ id: node.id })
  const { dropState } = useDropContext()
  const root = useTemplateBuilderStore((s) => s.root)
  const isRoot = root?.id === node.id
  const selectedNodeId = useTemplateBuilderStore((s) => s.selectedNodeId)
  const isSelected = selectedNodeId === node.id
  const columns = node.props.columns ?? 12
  const abrirModalGuardarSeccion = useTemplateBuilderStore((s) => s.abrirModalGuardarSeccion)

  const showDropIndicator =
    dropState.activeId &&
    dropState.targetRow !== null &&
    dropState.targetColumn !== null &&
    dropState.targetSectionId === node.id

  const gridContent = (
    <div
      ref={setNodeRef}
      style={{
        ...nodeStyleToCss(node.style),
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gridAutoRows: "5mm",
        gridAutoFlow: "row",
        alignItems: "stretch",
        gap: node.props.gap ? `${node.props.gap}mm` : undefined,
        width: "100%",
        height: "100%",
        minHeight: isRoot ? undefined : "30px",
      }}
    >
      {node.children.map((child) => renderChild(child))}

      {node.children.length === 0 && !showDropIndicator && (
        <div
          style={{ gridColumn: `span ${columns}` }}
          className="flex flex-col items-center justify-center p-3 border border-dashed border-slate-300 rounded text-slate-400 gap-1 min-h-[50px] select-none"
        >
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <Plus className="size-3" />
            <span>{isRoot ? "Lienzo en blanco" : node.props.name || "Sección vacía"}</span>
          </div>
          <p className="text-[10px] text-slate-400">
            Arrastra componentes aquí.
          </p>
        </div>
      )}

      </div>
  )

  const dropOverlay = showDropIndicator && (
    <div
      style={{
        position: "absolute",
        top: `${(dropState.targetRow! - 1) * 5}mm`,
        left: `${((dropState.targetColumn! - 1) / columns) * 100}%`,
        width: `${(dropState.colSpan / columns) * 100}%`,
        height: `${dropState.rowSpan * 5}mm`,
        pointerEvents: "none",
      }}
      className="rounded bg-primary/10 border-2 border-dashed border-primary/60 z-30 transition-all duration-75 flex items-center justify-center text-[10px] font-semibold text-primary/80 shadow-xs"
    >
      <span className="bg-white/95 text-primary text-[10px] font-medium px-2 py-0.5 rounded shadow-2xs border border-primary/20">
        Soltar aquí
      </span>
    </div>
  )

  if (isRoot) {
    return (
      <div className="relative w-full h-full">
        {gridContent}
        {dropOverlay}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "group/section relative w-full h-full box-border transition-colors",
        isSelected
          ? "border-1.5 border-primary shadow-xs rounded-xs"
          : "border border-dashed border-slate-300/70 hover:border-slate-400/90 rounded-xs"
      )}
    >
      {/* Floating external tag / tab: situado FUERA de la cuadrícula interna sin consumir filas */}
      <div
        className={cn(
          "absolute -top-5.5 left-0 flex items-center gap-1.5 px-2 py-0.5 rounded-t text-[10px] font-medium select-none z-20 transition-all pointer-events-auto",
          isSelected
            ? "bg-primary text-white shadow-2xs opacity-100"
            : "bg-slate-100 text-slate-600 border border-b-0 border-slate-300 opacity-70 group-hover/section:opacity-100 hover:bg-slate-200"
        )}
      >
        <FolderKanban className="size-3" />
        <span className="font-semibold max-w-[160px] truncate">
          {node.props.name || "Sección"}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            abrirModalGuardarSeccion(node)
          }}
          className={cn(
            "ml-1 flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] transition-colors cursor-pointer",
            isSelected
              ? "bg-white/20 hover:bg-white/30 text-white"
              : "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200"
          )}
          title="Guardar sección en biblioteca"
        >
          <BookmarkPlus className="size-2.5" />
          <span>Guardar</span>
        </button>
      </div>

      {/* Grid Content directo 1:1, sin paddings ni márgenes que deformen las columnas */}
      {gridContent}

      {/* Indicador de soltado flotante sin alterar el flujo del CSS Grid */}
      {dropOverlay}
    </div>
  )
}

function StaticSection({ node, renderChild }: SectionRendererProps) {
  const columns = node.props.columns ?? 12

  return (
    <div
      style={{
        ...nodeStyleToCss(node.style),
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gridAutoRows: "5mm",
        gridAutoFlow: "row",
        alignItems: "stretch",
        gap: node.props.gap ? `${node.props.gap}mm` : undefined,
      }}
    >
      {node.children.map((child) => renderChild(child))}
    </div>
  )
}

export default function SectionRenderer({ node, renderChild }: SectionRendererProps) {
  const isPreview = useIsPreview()

  if (isPreview) {
    return <StaticSection node={node} renderChild={renderChild} />
  }

  return <DroppableSection node={node} renderChild={renderChild} />
}
