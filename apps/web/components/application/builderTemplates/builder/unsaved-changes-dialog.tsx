"use client"

import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"

interface UnsavedChangesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Sale del lienzo descartando los cambios. */
  onDiscard: () => void
  description?: string
}

/** Aviso al salir del lienzo con cambios sin guardar: sin difuminado (solo los asistentes lo llevan), colores y texto de Lenio y la acción segura como principal. */
export default function UnsavedChangesDialog({
  open,
  onOpenChange,
  onDiscard,
  description = "Hiciste cambios en este documento que todavía no están guardados. Si sales ahora, se perderán.",
}: UnsavedChangesDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md">
        <DialogHeader className="space-y-2 px-2 pt-2 text-left">
          <span className="w-fit rounded-full bg-warning-subtle px-2.5 py-0.5 text-xs font-medium text-warning-foreground">Cambios sin guardar</span>
          <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">¿Salir sin guardar?</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>
        {/* El pie del diálogo se conserva: ocupa todo el ancho, de borde a borde. */}
        <DialogFooter className="sm:justify-between">
          <Button type="button" variant="ghost" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={onDiscard}>
            Salir sin guardar
          </Button>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Seguir editando
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
