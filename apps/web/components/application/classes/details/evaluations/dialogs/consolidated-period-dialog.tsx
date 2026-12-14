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
import { usePeriodConsolidated, useReopenAcademicPeriod } from "@/hooks/evaluations/use-academic-period-actions"
import { sileo } from "sileo"
import { Award, Lock, Unlock, Users, CheckCircle2, XCircle, Download, MessageSquareText } from "lucide-react"

interface ConsolidatedPeriodDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    periodId?: string | null
    periodName?: string
    passingScore?: number
    decimalPlaces?: number
}

export function ConsolidatedPeriodDialog({
    open,
    onOpenChange,
    classId,
    periodId,
    periodName,
    passingScore = 3.0,
    decimalPlaces = 1,
}: ConsolidatedPeriodDialogProps) {
    const { data, isLoading } = usePeriodConsolidated(classId, periodId || undefined)
    const reopenPeriod = useReopenAcademicPeriod(classId)

    if (!periodId) return null

    const handleReopen = async () => {
        try {
            await reopenPeriod.mutateAsync({ periodId })
            sileo.success({
                title: "Periodo reabierto",
                description: `El periodo "${periodName || "seleccionado"}" vuelve a estar editable.`,
            })
            onOpenChange(false)
        } catch (err: any) {
            sileo.error({
                title: "Error al reabrir",
                description: err?.message || "No se pudo reabrir el periodo.",
            })
        }
    }

    const students = data?.studentSummaries || data?.students || []
    // Los estudiantes sin ninguna nota (finalScore null) no cuentan como reprobados ni entran al promedio
    const gradedStudents = students.filter((s) => s.finalScore !== null && s.finalScore !== undefined)
    const passingCount = gradedStudents.filter((s) => s.isPassing).length
    const failingCount = gradedStudents.length - passingCount
    const groupAverage =
        gradedStudents.length > 0
            ? Number((gradedStudents.reduce((acc, s) => acc + (s.finalScore ?? 0), 0) / gradedStudents.length).toFixed(decimalPlaces))
            : 0

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl rounded-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-h-[85vh] flex flex-col">
                <DialogHeader className="space-y-1 shrink-0">
                    <div className="flex items-center justify-between">
                        <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Award className="size-5 text-[#19303E] dark:text-emerald-400" />
                            Consolidado Oficial: {data?.periodName || periodName}
                        </DialogTitle>
                        {data?.isClosed && (
                            <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-300 gap-1 font-bold text-[11px]">
                                <Lock className="size-3" /> Periodo Cerrado
                            </Badge>
                        )}
                    </div>
                    <DialogDescription className="text-xs text-slate-500">
                        Sábana de notas definitivas calculadas tras el cierre del periodo y juicios valorativos asociados.
                    </DialogDescription>
                </DialogHeader>

                {/* Métricas rápidas del periodo */}
                <div className="grid grid-cols-3 gap-3 py-2 shrink-0">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-center">
                        <span className="text-[10px] text-slate-500 font-medium">Promedio Grupal</span>
                        <p className="text-lg font-black text-slate-900 dark:text-white">
                            {groupAverage.toFixed(decimalPlaces)}
                        </p>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 text-center">
                        <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">Aprobados</span>
                        <p className="text-lg font-black text-emerald-800 dark:text-emerald-300">
                            {passingCount} <span className="text-xs font-normal">({students.length ? Math.round((passingCount / students.length) * 100) : 0}%)</span>
                        </p>
                    </div>
                    <div className="p-3 rounded-xl bg-red-50/60 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 text-center">
                        <span className="text-[10px] text-red-700 dark:text-red-400 font-medium">Reprobados</span>
                        <p className="text-lg font-black text-red-800 dark:text-red-300">
                            {failingCount} <span className="text-xs font-normal">({students.length ? Math.round((failingCount / students.length) * 100) : 0}%)</span>
                        </p>
                    </div>
                </div>

                {/* Lista de estudiantes, notas definitivas, descriptores y observaciones */}
                <div className="flex-1 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 p-1 space-y-1">
                    {isLoading ? (
                        <div className="p-8 text-center text-xs text-slate-500">Cargando consolidado...</div>
                    ) : students.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-500">No hay estudiantes registrados en este periodo.</div>
                    ) : (
                        students.map((student, idx) => (
                            <div key={student.studentId} className="p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2 min-w-0 pr-2">
                                        <span className="w-5 text-[11px] font-mono text-slate-400 text-right">{idx + 1}</span>
                                        <span className="font-bold text-slate-900 dark:text-white truncate">{student.fullName}</span>
                                        {student.studentCode && <span className="text-[10px] text-slate-400 font-mono">({student.studentCode})</span>}
                                    </div>
                                    <div className="flex items-center gap-2.5 shrink-0">
                                        {student.performanceLevel && (
                                            <Badge variant="outline" className="text-[10px] font-semibold bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700">
                                                {student.performanceLevel}
                                            </Badge>
                                        )}
                                        <span className={`px-2.5 py-0.5 rounded-lg text-xs font-black min-w-10 text-center ${
            student.finalScore === null || student.finalScore === undefined
                                                ? "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                                : student.isPassing
                                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300"
                                                    : "bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300"
                                        }`}>
                                            {student.finalScore === null || student.finalScore === undefined ? "–" : student.finalScore.toFixed(decimalPlaces)}
                                        </span>
                                    </div>
                                </div>

                                {/* Descriptores y Observaciones si existen */}
                                {(student.performanceDescriptor || student.teacherObservation) && (
                                    <div className="ml-7 space-y-1.5 pt-0.5">
                                        {student.performanceDescriptor && (
                                            <div className="text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-md px-2.5 py-1.5 border border-slate-100 dark:border-slate-800 flex items-start gap-1.5">
                                                <Award className="size-3.5 text-primary shrink-0 mt-0.5" />
                                                <span className="leading-relaxed">
                                                    <strong>Desempeño:</strong> {student.performanceDescriptor}
                                                </span>
                                            </div>
                                        )}
                                        {student.teacherObservation && (
                                            <div className="text-[11px] text-amber-900 dark:text-amber-200 bg-amber-50/70 dark:bg-amber-950/40 rounded-md px-2.5 py-1.5 border border-amber-200/60 dark:border-amber-900/30 flex items-start gap-1.5">
                                                <MessageSquareText className="size-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                                <span className="leading-relaxed">
                                                    <strong>Observación:</strong> {student.teacherObservation}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                <DialogFooter className="pt-3 gap-2 shrink-0 justify-between sm:justify-between">
                    <div>
                        {data?.isClosed && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={reopenPeriod.isPending}
                                onClick={handleReopen}
                                className="h-8 text-xs rounded-xl border-amber-300 text-amber-800 hover:bg-amber-50 dark:border-amber-700 dark:text-amber-300 gap-1.5 cursor-pointer"
                            >
                                <Unlock className="size-3.5" />
                                <span>{reopenPeriod.isPending ? "Reabriendo..." : "Reabrir Periodo"}</span>
                            </Button>
                        )}
                    </div>
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-8 text-xs rounded-xl !bg-[#19303E] !text-white"
                    >
                        Cerrar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
