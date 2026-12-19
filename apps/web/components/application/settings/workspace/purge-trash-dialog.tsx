"use client"

import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { TRASH_KIND_META, purgeWarning } from "@/lib/trash"
import type { TrashItem } from "@/types/trash"

interface PurgeTrashDialogProps {
    item: TrashItem | null
    onOpenChange: (open: boolean) => void
    onConfirm: () => void
    isPending?: boolean
}

/** Confirmación para borrar definitivamente algo de la papelera: sin difuminado, la acción segura como principal. */
export function PurgeTrashDialog({ item, onOpenChange, onConfirm, isPending = false }: PurgeTrashDialogProps) {
    return (
        <Dialog open={item !== null} onOpenChange={onOpenChange}>
            <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md">
                {item && (
                    <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                        <span className="w-fit rounded-full bg-destructive-subtle px-2.5 py-0.5 text-xs font-medium text-destructive">Eliminar definitivamente</span>
                        <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">¿Eliminar «{item.name}» para siempre?</DialogTitle>
                        <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                            {TRASH_KIND_META[item.kind].label}: {purgeWarning(item.kind)} Después de esto no se podrá recuperar.
                        </DialogDescription>
                    </DialogHeader>
                )}
                <DialogFooter className="sm:justify-between">
                    <Button type="button" variant="ghost" className="text-destructive hover:bg-destructive/10 hover:text-destructive" disabled={isPending} onClick={onConfirm}>
                        {isPending ? "Eliminando…" : "Eliminar para siempre"}
                    </Button>
                    <Button type="button" onClick={() => onOpenChange(false)}>
                        Cancelar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
