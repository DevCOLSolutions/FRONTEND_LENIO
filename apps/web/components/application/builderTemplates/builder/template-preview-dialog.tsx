"use client"

import React from "react"
import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import { GridEngine } from "@/types/builderTemplate/grid/grid-engine"
import DraggableNode from "../renderer/draggable-node"
import { PreviewContext } from "../renderer/preview-context"
import { Button } from "@workspace/ui/components/button"
import { Printer, Eye, Pencil } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@workspace/ui/components/dialog"

interface TemplatePreviewDialogProps {
  isOpen: boolean
  onClose: () => void
  nombreTemplate: string
  root: TemplateNode | null
  canvas: TemplateCanvas
  onEdit?: () => void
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

export default function TemplatePreviewDialog({
  isOpen,
  onClose,
  nombreTemplate,
  root,
  canvas,
  onEdit,
}: TemplatePreviewDialogProps) {
  if (!root) return null

  const grid = GridEngine.create(canvas)
  const page = canvas.page

  const rowsPerPage = grid.totalRows
  const maxContentRow = getMaxBottomRow(root)
  const totalPages = Math.max(1, Math.ceil(maxContentRow / rowsPerPage))

  const handlePrint = () => {
    window.print()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-5xl w-[95vw] h-[92vh] flex flex-col p-0 gap-0 overflow-hidden bg-muted/20 rounded-lg">
        {/* Header toolbar */}
        <div className="flex items-center justify-between px-6 py-3 bg-background border-b border-border shrink-0 pr-12 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-muted text-foreground">
              <Eye className="size-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-semibold text-foreground">
                Vista previa: {nombreTemplate}
              </DialogTitle>
              <p className="text-[11px] text-muted-foreground">
                Hoja {page.tamano.toUpperCase()} ({page.orientacion === "landscape" ? "Horizontal" : "Vertical"}) • {totalPages} {totalPages === 1 ? "Página" : "Páginas"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="gap-1.5 text-xs font-medium rounded-lg border-border hover:bg-muted"
            >
              <Printer className="size-3.5" />
              <span>Imprimir / PDF</span>
            </Button>

            {onEdit && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  onClose()
                  onEdit()
                }}
                className="gap-1.5 text-xs font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Pencil className="size-3.5" />
                <span>Editar plantilla</span>
              </Button>
            )}
          </div>
        </div>

        {/* Paper Container con soporte multi-hoja y print:break-after-page */}
        <div className="flex-1 overflow-auto p-8 flex flex-col items-center justify-start gap-8 bg-slate-100/90 print:p-0 print:bg-white print:gap-0">
          <PreviewContext.Provider value={true}>
            {Array.from({ length: totalPages }).map((_, pageIdx) => {
              const pageChildren =
                root.type === "section" && Array.isArray(root.children)
                  ? root.children.filter(
                      (c: TemplateNode) =>
                        Math.floor(((c.placement.row || 1) - 1) / rowsPerPage) === pageIdx
                    )
                  : []

              return (
                <div
                  key={pageIdx}
                  className="bg-white shadow-xl border border-slate-200 print:shadow-none print:border-none relative box-border print:break-after-page"
                  style={{
                    width: `${grid.pageWidthMm}mm`,
                    height: `${grid.pageHeightMm}mm`,
                    paddingTop: `${page.margenes.top}mm`,
                    paddingBottom: `${page.margenes.bottom}mm`,
                    paddingLeft: `${page.margenes.left}mm`,
                    paddingRight: `${page.margenes.right}mm`,
                    fontFamily: page.fontFamily ? `'${page.fontFamily}', sans-serif` : undefined,
                  }}
                >
                  <div
                    style={{
                      width: `${grid.usableWidthMm}mm`,
                      height: `${grid.usableHeightMm}mm`,
                      display: "grid",
                      gridTemplateColumns: `repeat(${grid.config.columns}, 1fr)`,
                      gridAutoRows: `${grid.config.rowHeightMm}mm`,
                      alignContent: "start",
                    }}
                  >
                    {pageChildren.map((child: TemplateNode) => (
                      <DraggableNode
                        key={child.id}
                        node={{
                          ...child,
                          placement: {
                            ...child.placement,
                            row: (child.placement.row || 1) - pageIdx * rowsPerPage,
                          },
                        }}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </PreviewContext.Provider>
        </div>
      </DialogContent>
    </Dialog>
  )
}
