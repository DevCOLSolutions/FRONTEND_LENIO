"use client"

import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"

interface DeleteDocumentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Nombre del documento que se va a eliminar. */
  name: string
  onConfirm: () => void
  isPending?: boolean
}

/** Confirmación para eliminar un documento: sin difuminado, colores y texto de Lenio, la acción segura como principal y el pie siempre presente. */
export default function DeleteDocumentDialog({ open, onOpenChange, name, onConfirm, isPending = false }: DeleteDocumentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md">
        <DialogHeader className="space-y-2 px-2 pt-2 text-left">
          <span className="w-fit rounded-full bg-destructive-subtle px-2.5 py-0.5 text-xs font-medium text-destructive">Eliminar documento</span>
          <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">¿Eliminar «{name}»?</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            Se borrará con todas sus versiones y no se podrá recuperar. Si ya tiene planeaciones, se archiva en su lugar para que no se pierdan.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-between">
          <Button type="button" variant="ghost" className="text-destructive hover:bg-destructive/10 hover:text-destructive" disabled={isPending} onClick={onConfirm}>
            {isPending ? "Eliminando…" : "Eliminar"}
          </Button>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
