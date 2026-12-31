"use client"

import type { ReactNode } from "react"
import { Eye, Printer } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogTitle } from "@workspace/ui/components/dialog"

interface PaperDialogProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description: ReactNode
  /** Botones propios, después de «Imprimir / PDF». */
  actions?: ReactNode
  /** Las hojas: es lo único que sale al imprimir. */
  children: ReactNode
}

/** Una ventana con el documento en su papel, para verlo e imprimirlo. */
export function PaperDialog({ isOpen, onClose, title, description, actions, children }: PaperDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-5xl w-[95vw] h-[92vh] flex flex-col p-0 gap-0 overflow-hidden bg-muted/20 rounded-lg">
        <div className="flex items-center justify-between px-6 py-3 bg-background border-b border-border shrink-0 pr-12 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-muted text-foreground">
              <Eye className="size-4" />
            </div>
            <div>
              <DialogTitle className="text-sm font-semibold text-foreground">{title}</DialogTitle>
              <p className="text-[11px] text-muted-foreground">{description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="gap-1.5 text-xs font-medium rounded-lg border-border hover:bg-muted"
            >
              <Printer className="size-3.5" />
              <span>Imprimir / PDF</span>
            </Button>
            {actions}
          </div>
        </div>

        {/* Contenedor con soporte multi-hoja: cada hoja sale en una página al imprimir. */}
        <div data-print-area className="flex-1 overflow-auto p-8 flex flex-col items-center justify-start gap-8 bg-slate-100/90 print:p-0 print:bg-white print:gap-0">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
