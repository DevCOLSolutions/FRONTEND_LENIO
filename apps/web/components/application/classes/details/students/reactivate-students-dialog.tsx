"use client"

import { useState } from "react"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Textarea } from "@workspace/ui/components/textarea"
import { useReactivateStudents } from "@/hooks/classes/use-withdraw-students"

interface ReactivateStudentsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    claseId?: string
    students: { id: string; name: string }[]
    onReactivated?: () => void
}

/** Devolver a la clase, con un motivo opcional que queda en el historial. */
export function ReactivateStudentsDialog({ open, onOpenChange, claseId, students, onReactivated }: ReactivateStudentsDialogProps) {
    const reactivate = useReactivateStudents(claseId)
    const [reason, setReason] = useState("")
    const single = students.length === 1 ? students[0] : null

    const change = (next: boolean) => {
        if (!next) setReason("")
        onOpenChange(next)
    }

    const confirm = async () => {
        try {
            await reactivate.mutateAsync({ studentIds: students.map((s) => s.id), reason })
            change(false)
            onReactivated?.()
        } catch {
            // El aviso lo da el hook; el diálogo se queda abierto para reintentar
        }
    }

    return (
        <ConfirmDialog
            open={open}
            onOpenChange={change}
            tag="Estudiantes"
            title={single ? `¿Reincorporar a ${single.name}?` : `¿Reincorporar ${students.length} estudiantes?`}
            description={single ? "Vuelve a la clase con sus datos de antes." : "Vuelven a la clase con sus datos de antes."}
            confirmLabel="Reincorporar"
            isPending={reactivate.isPending}
            onConfirm={confirm}
        >
            <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={500}
                rows={2}
                aria-label="Motivo del reingreso"
                placeholder="Motivo (opcional)"
            />
        </ConfirmDialog>
    )
}
