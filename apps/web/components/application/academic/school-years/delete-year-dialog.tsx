"use client"

import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"

interface DeleteYearDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    name: string
    onConfirm: () => void
    isPending?: boolean
}

/** Confirmación para eliminar un año escolar. */
export function DeleteYearDialog({ open, onOpenChange, name, onConfirm, isPending = false }: DeleteYearDialogProps) {
    return (
        <ConfirmDialog
            open={open}
            onOpenChange={onOpenChange}
            tag="Eliminar año escolar"
            title={`¿Eliminar el año ${name}?`}
            description="Pasa a la papelera de Ajustes y lo puedes recuperar mientras no se borre para siempre. Solo se puede eliminar un año que no tenga clases ni matrículas. Si es el año activo, tu espacio queda sin año hasta que crees o actives otro."
            confirmLabel="Eliminar"
            variant="destructive"
            isPending={isPending}
            onConfirm={onConfirm}
        />
    )
}
