"use client"

import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"

interface RemoveStudentsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    students: { id: string; name: string }[]
    isPending: boolean
    onConfirm: () => void | Promise<void>
}

/** Eliminar es para quien se agregó por error: solo se ofrece cuando no tiene notas, asistencia ni traslados. */
export function RemoveStudentsDialog({ open, onOpenChange, students, isPending, onConfirm }: RemoveStudentsDialogProps) {
    const single = students.length === 1 ? students[0] : null

    return (
        <ConfirmDialog
            open={open}
            onOpenChange={onOpenChange}
            variant="destructive"
            tag="Estudiantes"
            title={single ? `¿Eliminar a ${single.name} de la clase?` : `¿Eliminar ${students.length} estudiantes de la clase?`}
            description="Úsalo si fue un error al agregar. No tiene notas ni asistencia en esta clase."
            confirmLabel="Eliminar"
            isPending={isPending}
            onConfirm={onConfirm}
        />
    )
}
