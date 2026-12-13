"use client"

import React from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { AcademicPeriodDto } from "@/types/gradebook"
import { useCloseAcademicPeriod } from "@/hooks/evaluations/use-academic-period-actions"
import { usePeriodObservations } from "@/hooks/evaluations/use-period-observations"
import { sileo } from "sileo"
import { Lock, AlertTriangle, CheckCircle2 } from "lucide-react"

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
            sileo.error({ title: "Error", description: "Identificador del periodo no disponible." })
            return
        }

        try {
            await closePeriod.mutateAsync({
                periodId: period.id,
                studentObservations: effectiveObservations && effectiveObservations.length > 0 ? effectiveObservations : undefined,
            })
            sileo.success({
                title: "Periodo cerrado y consolidado",
                description: `Las calificaciones de "${period.name}" han sido congeladas y consolidadas.`,
            })
            onPeriodClosed?.()
            onOpenChange(false)
        } catch (err: any) {
            sileo.error({
                title: "Error al cerrar periodo",
                description: err?.message || "No se pudo cerrar el periodo.",
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <DialogHeader className="space-y-2 text-center sm:text-left">
                    <div className="size-11 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center justify-center mx-auto sm:mx-0">
                        <Lock className="size-5" />
                    </div>
                    <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
                        Cerrar y Consolidar {period.name}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500 leading-relaxed">
                        Al cerrar este periodo académico se calcularán y registrarán oficialmente las definitivas de todos los estudiantes. Las celdas de este periodo quedarán bloqueadas contra edición.
                    </DialogDescription>
                </DialogHeader>

                <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/40 space-y-1.5 text-xs text-amber-900 dark:text-amber-200">
                    <div className="flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span>Confirmación Pedagógica</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                        Ponderación de este periodo: <strong>{period.weightPercentage}%</strong> sobre la nota final del año. Podrás reabrirlo posteriormente si requieres hacer ajustes.
                    </p>
                    {effectiveObservations && effectiveObservations.length > 0 && (
                        <p className="text-[11px] text-emerald-800 dark:text-emerald-300 font-medium pt-1 border-t border-amber-200 dark:border-amber-900/40 flex items-center gap-1">
                            <CheckCircle2 className="size-3 shrink-0" />
                            <span>Se consolidarán <strong>{effectiveObservations.length}</strong> observaciones cualitativas de estudiantes.</span>
                        </p>
                    )}
                </div>

                <DialogFooter className="pt-2 gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="h-9 text-xs rounded-xl"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        disabled={closePeriod.isPending}
                        onClick={handleConfirm}
                        className="h-9 text-xs rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
                    >
                        {closePeriod.isPending ? "Consolidando..." : "Confirmar Cierre"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
