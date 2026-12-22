"use client"

import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { useStudentsWithGrades } from "@/hooks/classes/use-students-with-grades"

interface RemoveStudentsDialogProps {
    open: boolean
    /** Ya se puede saber si habrá que sacar a alguien: revisa las notas antes de que abra. */
    prefetch?: boolean
    onOpenChange: (open: boolean) => void
    claseId: string
    students: { id: string; name: string }[]
    isPending: boolean
    onConfirm: () => void | Promise<void>
}

/** Confirmación para sacar estudiantes de la clase. Si alguno tiene notas, hay que escribir un texto. */
export function RemoveStudentsDialog({ open, prefetch = false, onOpenChange, claseId, students, isPending, onConfirm }: RemoveStudentsDialogProps) {
    const { isChecking, unknown, ids } = useStudentsWithGrades(claseId, open || prefetch)
    const single = students.length === 1 ? students[0] : null
    const graded = students.filter((s) => ids.has(s.id)).length
    const needsText = unknown || graded > 0

    const title = single ? `¿Sacar a ${single.name} de la clase?` : `¿Sacar ${students.length} estudiantes de la clase?`

    let description: string
    if (graded > 0) {
        const who = single ? "Tiene notas en esta clase." : graded === 1 ? "Uno de ellos tiene notas en esta clase." : `${graded} de ellos tienen notas en esta clase.`
        description = `${who} No se borran: si vuelves a agregar a ${single || graded === 1 ? "esa persona" : "esas personas"}, vuelven a verse.`
    } else if (unknown) description = "No pude revisar si hay notas, así que confirma con cuidado."
    else description = single ? "Dejará de salir en esta clase. Puedes volver a agregarlo cuando quieras." : "Dejarán de salir en esta clase. Puedes volver a agregarlos cuando quieras."

    return (
        <ConfirmDialog
            // Abre cuando ya sabe qué decir, así no cambia de tamaño a la vista
            open={open && !isChecking}
            onOpenChange={onOpenChange}
            variant="destructive"
            tag="Estudiantes"
            title={title}
            description={description}
            confirmText={needsText ? (single ? single.name : "Sacar estudiantes") : undefined}
            confirmLabel="Sacar de la clase"
            isPending={isPending}
            onConfirm={onConfirm}
        />
    )
}
