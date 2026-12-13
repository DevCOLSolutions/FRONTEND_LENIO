"use client"

import React, { useState, useLayoutEffect } from "react"
import { useDroppable } from "@dnd-kit/core"
import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { GridEngine } from "@/types/builderTemplate/grid/grid-engine"
import { PixelGrid } from "@/types/builderTemplate/grid/pixel-grid"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import GridOverlay from "../grid/grid-overlay"
import DraggableNode from "../renderer/draggable-node"
import { useDropContext } from "../renderer/drag-context"
import { Plus, Trash2, FileText } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

interface BuilderCanvasProps {
  canvas: TemplateCanvas
  zoom: number
  showGrid: boolean
  canvasRef: React.RefObject<HTMLDivElement | null>
  pixelGrid: PixelGrid
  onPixelGridChange?: (grid: PixelGrid) => void
  children?: React.ReactNode
}

function getMaxBottomRow(node: TemplateNode | null): number {
  if (!node) return 1
  let max = (node.placement?.row || 1) + (node.placement?.rowSpan || 1) - 1
  if (node.type === "section" && node.children) {
    for (const child of node.children) {
      const childMax = getMaxBottomRow(child)
      if (childMax > max) max = childMax
    }
  }
  return max
}

interface PageSheetProps {
  pageIdx: number
  totalPages: number
  rowsPerPage: number
  grid: ReturnType<typeof GridEngine.create>
  canvas: TemplateCanvas
  showGrid: boolean
  canvasRef?: React.RefObject<HTMLDivElement | null>
  root: TemplateNode | null
}

function PageSheet({
  pageIdx,
  totalPages,
  rowsPerPage,
  grid,
  canvas,
  showGrid,
  canvasRef,
  root,
}: PageSheetProps) {
  const page = canvas.page
  const droppableId = pageIdx === 0 ? "root" : `root-page-${pageIdx}`
  const { setNodeRef } = useDroppable({
    id: droppableId,
    data: {
      isRootPage: true,
      pageIndex: pageIdx,
    },
  })

  const { dropState } = useDropContext()

  const rawChildren: TemplateNode[] =
    root && root.type === "section" && Array.isArray(root.children) ? root.children : []

  // Filtrar hijos de root que pertenecen a esta página
  const pageChildren: TemplateNode[] = rawChildren.filter((child: TemplateNode) => {
    const startRow = child.placement?.row || 1
    const itemPage = Math.floor((startRow - 1) / rowsPerPage)
    return itemPage === pageIdx
  })

  const isTargetThisPage =
    dropState.activeId &&
    dropState.targetRow !== null &&
    dropState.targetColumn !== null &&
    (dropState.targetSectionId === droppableId ||
      (pageIdx === 0 && dropState.targetSectionId === "root"))

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      {/* Encabezado informativo de la hoja */}
      <div className="flex items-center justify-between w-full px-1 text-xs text-muted-foreground max-w-[216mm]">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded text-[11px]">
            Página {pageIdx + 1} de {totalPages}
          </span>
          <span className="text-[11px] text-slate-400">
            {page.tamano.toUpperCase()} • {page.orientacion === "landscape" ? "Horizontal" : "Vertical"}
          </span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">
          Filas {pageIdx * rowsPerPage + 1} a {(pageIdx + 1) * rowsPerPage}
        </span>
      </div>

      {/* Hoja de papel física */}
      <div
        className="bg-white shadow-md border origin-top relative rounded-xs transition-shadow hover:shadow-lg"
        style={{
          width: `${grid.pageWidthMm}mm`,
          height: `${grid.pageHeightMm}mm`,
          fontFamily: page.fontFamily ? `'${page.fontFamily}', sans-serif` : undefined,
        }}
      >
        <div
          ref={pageIdx === 0 ? canvasRef : undefined}
          className="absolute"
          style={{
            top: `${page.margenes.top}mm`,
            left: `${page.margenes.left}mm`,
            width: `${grid.usableWidthMm}mm`,
            height: `${grid.usableHeightMm}mm`,
          }}
        >
          {/* Cuadrícula de fondo */}
          <GridOverlay grid={grid} visible={showGrid} />

          {/* Contenedor Droppable de la Página */}
          <div
            ref={setNodeRef}
            className="relative w-full h-full"
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${grid.config.columns}, 1fr)`,
              gridAutoRows: `${grid.config.rowHeightMm}mm`,
              alignContent: "start",
            }}
          >
            {pageChildren.map((child: TemplateNode) => {
              // Ajustar fila relativa a esta página para el layout CSS Grid
              const localRow = (child.placement?.row || 1) - pageIdx * rowsPerPage
              const adjustedNode: TemplateNode = {
                ...child,
                placement: {
                  ...child.placement,
                  row: localRow,
                },
              }
              return <DraggableNode key={child.id} node={adjustedNode} />
            })}

            {pageChildren.length === 0 && !isTargetThisPage && (
              <div
                style={{ gridColumn: `span ${grid.config.columns}` }}
                className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 gap-2 min-h-[140px] my-4"
              >
                <FileText className="size-5 text-slate-300" />
                <p className="text-xs font-medium text-slate-500">Página {pageIdx + 1} vacía</p>
                <p className="text-[11px] text-slate-400 text-center max-w-xs">
                  Arrastra componentes desde la barra lateral izquierda hacia aquí para poblar esta página.
                </p>
              </div>
            )}

            {/* Indicador de soltado (Drop preview) */}
            {isTargetThisPage && (
              <div
                style={{
                  gridRowStart: dropState.targetRow!,
                  gridColumnStart: dropState.targetColumn!,
                  gridRowEnd: `span ${dropState.rowSpan}`,
                  gridColumnEnd: `span ${dropState.colSpan}`,
                  pointerEvents: "none",
                }}
                className="rounded-md bg-primary/15 border-2 border-dashed border-primary z-30 flex items-center justify-center text-xs font-semibold text-primary shadow-xs"
              >
                Soltar aquí (Pág. {pageIdx + 1})
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function BuilderCanvas({
  canvas,
  zoom,
  showGrid,
  canvasRef,
  onPixelGridChange,
}: BuilderCanvasProps) {
  const grid = GridEngine.create(canvas)
  const root = useTemplateBuilderStore((s) => s.root)

  const [manualExtraPages, setManualExtraPages] = useState(0)

  const rowsPerPage = grid.totalRows
  const maxContentRow = root ? getMaxBottomRow(root) : 1
  const autoPages = Math.max(1, Math.ceil(maxContentRow / rowsPerPage))
  const totalPages = autoPages + manualExtraPages

  useLayoutEffect(() => {
    if (!canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const nextGrid: PixelGrid = {
      columns: grid.config.columns,
      columnWidthPx: rect.width / grid.config.columns,
      rowHeightPx: rect.height / grid.totalRows,
    }

    onPixelGridChange?.(nextGrid)
  }, [zoom, grid.config.columns, grid.totalRows, onPixelGridChange, canvasRef])

  return (
    <div className="flex-1 overflow-auto min-h-0 bg-muted/30 flex flex-col items-center py-10 px-4">
      <div
        className="flex flex-col items-center gap-10 origin-top"
        style={{ transform: `scale(${zoom})` }}
      >
        {Array.from({ length: totalPages }).map((_, pageIdx) => (
          <React.Fragment key={pageIdx}>
            <PageSheet
              pageIdx={pageIdx}
              totalPages={totalPages}
              rowsPerPage={rowsPerPage}
              grid={grid}
              canvas={canvas}
              showGrid={showGrid}
              canvasRef={pageIdx === 0 ? canvasRef : undefined}
              root={root}
            />

            {/* Divisor de salto de página si hay páginas posteriores */}
            {pageIdx < totalPages - 1 && (
              <div className="flex items-center gap-3 py-1 w-full max-w-[216mm] select-none text-muted-foreground/60 text-xs">
                <div className="flex-1 border-t border-dashed border-slate-300" />
                <span className="text-[11px] font-medium tracking-wide">
                  Salto de página (Pág. {pageIdx + 1} / {pageIdx + 2})
                </span>
                <div className="flex-1 border-t border-dashed border-slate-300" />
              </div>
            )}
          </React.Fragment>
        ))}

        {/* Barra de control para agregar/quitar páginas manuales */}
        <div className="flex items-center gap-2 pt-2 pb-8">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setManualExtraPages((p) => p + 1)}
            className="gap-1.5 text-xs bg-white hover:bg-slate-50 border-slate-300 shadow-2xs font-medium text-slate-700"
          >
            <Plus className="size-3.5" />
            Agregar otra página
          </Button>

          {manualExtraPages > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setManualExtraPages((p) => Math.max(0, p - 1))}
              className="gap-1.5 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 font-medium"
            >
              <Trash2 className="size-3.5" />
              Quitar última página
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
