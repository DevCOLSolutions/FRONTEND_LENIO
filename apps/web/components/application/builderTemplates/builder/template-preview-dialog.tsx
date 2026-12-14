"use client"

import React from "react"
import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import TemplatePaper from "../renderer/template-paper"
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

export default function TemplatePreviewDialog({
  isOpen,
  onClose,
  nombreTemplate,
  root,
  canvas,
  onEdit,
}: TemplatePreviewDialogProps) {
  if (!root) return null

  const page = canvas.page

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
                Hoja {page.tamano.toUpperCase()} ({page.orientacion === "landscape" ? "Horizontal" : "Vertical"})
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
        <div data-print-area className="flex-1 overflow-auto p-8 flex flex-col items-center justify-start gap-8 bg-slate-100/90 print:p-0 print:bg-white print:gap-0">
          <TemplatePaper root={root} canvas={canvas} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
