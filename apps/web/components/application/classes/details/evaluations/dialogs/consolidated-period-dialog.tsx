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
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { usePeriodConsolidated, useReopenAcademicPeriod } from "@/hooks/evaluations/use-academic-period-actions"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"
import { useIsConsultingClass } from "@/store/class-store"
import { Lock, Unlock } from "lucide-react"
import { RecoveredMark } from "../recovered-mark"

interface ConsolidatedPeriodDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    periodId?: string | null
    periodName?: string
    decimalPlaces?: number
    /** Abre la confirmación para cerrar el periodo (solo se ofrece mientras el periodo está abierto). */
    onRequestClose?: () => void
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: "success" | "destructive" }) {
    return (
        <div className="flex items-baseline gap-2">
            <span className="text-xs text-muted-foreground">{label}</span>
            <span
                className={`text-sm font-semibold ${
                    tone === "success" ? "text-success" : tone === "destructive" ? "text-destructive" : "text-foreground"
                }`}
            >
                {value}
            </span>
        </div>
    )
}

export function ConsolidatedPeriodDialog({
    open,
    onOpenChange,
    classId,
    periodId,
    periodName,
    decimalPlaces = 1,
    onRequestClose,
}: ConsolidatedPeriodDialogProps) {
    const { data, isLoading } = usePeriodConsolidated(classId, periodId || undefined)
    const isConsulting = useIsConsultingClass()
    const reopenPeriod = useReopenAcademicPeriod(classId)

    if (!periodId) return null

    const handleReopen = async () => {
        try {
            await reopenPeriod.mutateAsync({ periodId })
            notify.success("Reabrimos el periodo", `El periodo "${periodName || "seleccionado"}" vuelve a estar editable.`, { icon: <Unlock className="size-5 text-primary" /> })
            onOpenChange(false)
        } catch (err: unknown) {
            notify.error("No pudimos reabrir el periodo", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    const isClosed = Boolean(data?.isClosed)
    const students = data?.consolidatedStudents ?? []
    // Los estudiantes sin ninguna nota (finalScore null) no cuentan como reprobados ni entran al promedio
    const gradedStudents = students.filter((s) => s.finalScore !== null && s.finalScore !== undefined)
    const passingCount = gradedStudents.filter((s) => s.isPassing).length
    const failingCount = gradedStudents.length - passingCount
    const groupAverage =
        gradedStudents.length > 0
            ? gradedStudents.reduce((acc, s) => acc + (s.finalScore ?? 0), 0) / gradedStudents.length
            : null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
                <DialogHeader className="border-b border-border p-6 pb-4">
                    <DialogTitle className="flex flex-wrap items-center gap-2">
                        Consolidado del periodo
                        {(data?.periodName || periodName) && <Badge variant="outline">{data?.periodName || periodName}</Badge>}
                        {!isLoading && (
                            <Badge variant="secondary" className="gap-1">
                                {isClosed && <Lock className="size-3" />}
                                {isClosed ? "Cerrado" : "Abierto"}
                            </Badge>
                        )}
                    </DialogTitle>
                    <DialogDescription>
                        {isClosed
                            ? "Notas definitivas del periodo con su nivel de desempeño, juicio valorativo y observaciones."
                            : "Las notas definitivas se consolidan cuando cierras el periodo. Mientras esté abierto puedes seguir editando las valoraciones."}
                    </DialogDescription>
                </DialogHeader>

                {isClosed && gradedStudents.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-b border-border px-6 py-3">
                        <Metric label="Promedio del grupo" value={groupAverage !== null ? groupAverage.toFixed(decimalPlaces) : "–"} />
                        <Metric label="Aprobados" value={String(passingCount)} tone="success" />
                        <Metric label="Reprobados" value={String(failingCount)} tone={failingCount > 0 ? "destructive" : undefined} />
                    </div>
                )}

                <div className="flex-1 overflow-y-auto">
                    {isLoading ? (
                        <div className="space-y-2 p-6">
                            {[0, 1, 2, 3].map((i) => (
                                <Skeleton key={i} className="h-10 rounded-lg" />
                            ))}
                        </div>
                    ) : students.length === 0 ? (
                        <div className="p-10 text-center">
                            <p className="text-sm font-medium text-foreground">
                                {isClosed ? "No hay estudiantes en este consolidado" : "Este periodo todavía no está consolidado"}
                            </p>
                            <p className="mx-auto mt-1 max-w-sm text-xs text-muted-foreground">
                                {isClosed
                                    ? "Aún no hay notas consolidadas para mostrar."
                                    : "Cuando termines de calificar, ciérralo para fijar las notas definitivas y asignar los descriptores de desempeño."}
                            </p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-border">
                            {students.map((student, idx) => {
                                const hasScore = student.finalScore !== null && student.finalScore !== undefined
                                return (
                                    <li key={student.studentId} className="space-y-2 px-6 py-3">
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <span className="w-5 text-right text-xs tabular-nums text-muted-foreground">{idx + 1}</span>
                                                <span className="truncate text-sm font-medium text-foreground">{student.fullName}</span>
                                            </div>
                                            <div className="flex shrink-0 items-center gap-3">
                                                {student.performanceLevel && <Badge variant="outline">{student.performanceLevel}</Badge>}
                                                <span
                                                    className={`w-10 text-right text-sm font-semibold tabular-nums ${
                                                        !hasScore
                                                            ? "text-muted-foreground"
                                                            : student.isPassing
                                                              ? "text-success"
                                                              : "text-destructive"
                                                    }`}
                                                >
                                                    {hasScore ? (student.finalScore as number).toFixed(decimalPlaces) : "–"}
                                                    {hasScore && (
                                                        <RecoveredMark recovery={student.recovery} finalGrade={student.finalScore as number} decimals={decimalPlaces} />
                                                    )}
                                                </span>
                                            </div>
                                        </div>

                                        {(student.performanceDescriptor || student.teacherObservation) && (
                                            <div className="ml-8 space-y-1 text-xs text-muted-foreground">
                                                {student.performanceDescriptor && (
                                                    <p>
                                                        <span className="font-medium text-foreground">Desempeño:</span>{" "}
                                                        {student.performanceDescriptor}
                                                    </p>
                                                )}
                                                {student.teacherObservation && (
                                                    <p>
                                                        <span className="font-medium text-foreground">Observación:</span>{" "}
                                                        {student.teacherObservation}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </div>

                <DialogFooter className="mx-0 mb-0 gap-2 border-t border-border px-6 py-4 sm:justify-between">
                    <div>
                        {!isLoading && isClosed && !isConsulting && (
                            <Button type="button" variant="outline" disabled={reopenPeriod.isPending} onClick={handleReopen}>
                                <Unlock className="size-4" />
                                {reopenPeriod.isPending ? "Reabriendo…" : "Reabrir periodo"}
                            </Button>
                        )}
                        {!isLoading && !isClosed && onRequestClose && (
                            <Button type="button" variant="outline" onClick={onRequestClose}>
                                <Lock className="size-4" />
                                Cerrar periodo
                            </Button>
                        )}
                    </div>
                    <Button type="button" onClick={() => onOpenChange(false)}>
                        Listo
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
