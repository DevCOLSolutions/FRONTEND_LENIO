"use client"

import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"

interface DeleteYearDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    name: string
    onConfirm: () => void
    isPending?: boolean
}

/** Confirmación para eliminar un año escolar: sin difuminado, colores y texto de Lenio, la acción segura como principal. */
export function DeleteYearDialog({ open, onOpenChange, name, onConfirm, isPending = false }: DeleteYearDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md">
                <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                    <span className="w-fit rounded-full bg-destructive-subtle px-2.5 py-0.5 text-xs font-medium text-destructive">Eliminar año escolar</span>
                    <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">¿Eliminar «{name}»?</DialogTitle>
                    <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                        Pasará a la papelera de Ajustes, donde puedes recuperarlo mientras no se borre definitivamente. Solo se puede eliminar un año que no tenga clases ni matrículas. Si es el año activo, el espacio quedará sin año hasta que crees o actives otro.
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
