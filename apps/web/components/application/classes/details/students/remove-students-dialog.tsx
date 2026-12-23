"use client"

import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"

interface RemoveStudentsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    students: { id: string; name: string; hasHistory?: boolean }[]
    isPending: boolean
    onConfirm: () => void | Promise<void>
}

/**
 * Sin historial basta confirmar. Quien ya salió de la clase (retirado o trasladado) también se puede eliminar,
 * pero como se borra lo que dejó, hay que escribir su nombre.
 */
export function RemoveStudentsDialog({ open, onOpenChange, students, isPending, onConfirm }: RemoveStudentsDialogProps) {
    const single = students.length === 1 ? students[0] : null
    const erasesHistory = students.some((s) => s.hasHistory)

    return (
        <ConfirmDialog
            open={open}
            onOpenChange={onOpenChange}
            variant="destructive"
            tag="Estudiantes"
            title={single ? `¿Eliminar a ${single.name} de la clase?` : `¿Eliminar ${students.length} estudiantes de la clase?`}
            description={
                erasesHistory
                    ? `Se borran para siempre ${single ? "sus" : "las"} notas, asistencia y entregas en esta clase. Las otras clases no cambian.`
                    : "Úsalo si fue un error al agregar. No tiene notas ni asistencia en esta clase."
            }
            confirmText={erasesHistory ? (single ? single.name : "Eliminar") : undefined}
            confirmLabel="Eliminar"
            isPending={isPending}
            onConfirm={onConfirm}
        />
    )
}
