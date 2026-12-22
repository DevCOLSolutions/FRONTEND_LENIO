"use client"

import { useState } from "react"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Textarea } from "@workspace/ui/components/textarea"
import { useWithdrawStudents } from "@/hooks/classes/use-withdraw-students"

interface WithdrawStudentsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    claseId?: string
    students: { id: string; name: string; hasHistory?: boolean }[]
    onWithdrawn?: () => void
}

/** Retirar de la clase. Si ya tiene notas o asistencia, hay que escribir un texto para confirmar. */
export function WithdrawStudentsDialog({ open, onOpenChange, claseId, students, onWithdrawn }: WithdrawStudentsDialogProps) {
    const withdraw = useWithdrawStudents(claseId)
    const [reason, setReason] = useState("")
    const single = students.length === 1 ? students[0] : null

    const change = (next: boolean) => {
        if (!next) setReason("")
        onOpenChange(next)
    }

    const confirm = async () => {
        try {
            await withdraw.mutateAsync({ studentIds: students.map((s) => s.id), reason })
            change(false)
            onWithdrawn?.()
        } catch {
            // El aviso lo da el hook; el diálogo se queda abierto para reintentar
        }
    }

    return (
        <ConfirmDialog
            open={open}
            onOpenChange={change}
            variant="destructive"
            tag="Estudiantes"
            title={single ? `¿Retirar a ${single.name}?` : `¿Retirar ${students.length} estudiantes?`}
            description={
                single
                    ? "Sale de la clase, pero sus notas y asistencia quedan guardadas y puede volver."
                    : "Salen de la clase, pero sus notas y asistencia quedan guardadas y pueden volver."
            }
            confirmText={students.some((s) => s.hasHistory) ? (single ? single.name : "Retirar estudiantes") : undefined}
            confirmLabel="Retirar"
            isPending={withdraw.isPending}
            onConfirm={confirm}
        >
            <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={500}
                rows={2}
                aria-label="Motivo del retiro"
                placeholder="Motivo (opcional)"
            />
        </ConfirmDialog>
    )
}
