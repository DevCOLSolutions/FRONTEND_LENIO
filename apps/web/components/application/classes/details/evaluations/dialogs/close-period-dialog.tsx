"use client"

import React from "react"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { AcademicPeriodDto } from "@/types/gradebook"
import { useCloseAcademicPeriod } from "@/hooks/evaluations/use-academic-period-actions"
import { usePeriodObservations } from "@/hooks/evaluations/use-period-observations"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"
import { Lock } from "lucide-react"

interface ClosePeriodDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    period?: AcademicPeriodDto | null
    onPeriodClosed?: () => void
    studentObservations?: Array<{ studentId: string; observation: string }>
}

export function ClosePeriodDialog({
    open,
    onOpenChange,
    classId,
    period,
    onPeriodClosed,
    studentObservations,
}: ClosePeriodDialogProps) {
    const closePeriod = useCloseAcademicPeriod(classId)
    const { data: fetchedObservations } = usePeriodObservations(classId, open ? period?.id : null)
    const effectiveObservations = studentObservations ?? fetchedObservations

    if (!period) return null

    const handleConfirm = async () => {
        if (!period.id) {
            notify.error("Algo salió mal", "Identificador del periodo no disponible.")
            return
        }

        try {
            await closePeriod.mutateAsync({
                periodId: period.id,
                studentObservations: effectiveObservations && effectiveObservations.length > 0 ? effectiveObservations : undefined,
            })
            notify.success("Cerramos el periodo", `Las calificaciones de "${period.name}" han sido congeladas y consolidadas.`, { icon: <Lock className="size-5 text-primary" /> })
            onPeriodClosed?.()
            onOpenChange(false)
        } catch (err: any) {
            notify.error("No pudimos cerrar el periodo", getApiErrorMessage(err, "Intenta de nuevo."))
            onOpenChange(false)
        }
    }

    return (
        <ConfirmDialog
            open={open}
            onOpenChange={onOpenChange}
            tag="Valoraciones"
            title={`¿Cerrar ${period.name}?`}
            description="Quedan fijas las definitivas y las notas pasan a solo lectura. Si necesitas corregir algo, puedes reabrirlo."
            confirmText={`Cerrar ${period.name}`}
            confirmLabel="Cerrar periodo"
            isPending={closePeriod.isPending}
            onConfirm={handleConfirm}
        />
    )
}
