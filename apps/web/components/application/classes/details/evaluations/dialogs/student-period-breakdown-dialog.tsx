"use client"

import React from "react"
import { useQuery } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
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
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import {
    CheckCircle2,
    XCircle,
    TrendingUp,
    Loader2,
    Calculator,
} from "lucide-react"
import { EjeIcon, ActividadIcon } from "../evaluation-icons"
import { useParams } from "next/navigation"
import { NodeGradeBreakdownDto } from "@/types/gradebook"
import { recoveryText } from "@/lib/period-recovery"
import { formatPercent } from "../gradebook-calculations"

interface StudentPeriodBreakdownDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    schemeId?: string | null
    studentId?: string | null
    studentName?: string
    studentAvatar?: string | null
    periodName?: string
    passingScore?: number
    decimalPlaces?: number
}

export function StudentPeriodBreakdownDialog({
    open,
    onOpenChange,
    schemeId,
    studentId,
    studentName = "Estudiante",
    studentAvatar,
    periodName = "Periodo",
    passingScore = 3.0,
    decimalPlaces = 1,
}: StudentPeriodBreakdownDialogProps) {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)

    const effectiveWorkspaceId =
        routeParams?.nanoId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        activeWorkspace?.id

    const { data: breakdownData, isLoading } = useQuery({
        queryKey: ["student-final-grade-breakdown", schemeId, studentId],
        enabled: Boolean(open && schemeId && studentId),
        queryFn: async () => {
            if (!schemeId || !studentId) return null
            const endpoint = ENDPOINTS.evaluationSchemes.finalGrade(schemeId, studentId)
            const headers: Record<string, string> = {}
            if (effectiveWorkspaceId) headers["X-Workspace-Id"] = effectiveWorkspaceId

            const response = await apiClient.get<any>(endpoint, {
                workspaceId: effectiveWorkspaceId,
                headers,
            })
            return response?.value || response?.data?.value || response?.data || response
        },
    })

    const finalGrade = breakdownData?.finalGrade ?? null
    const effectivePassing = breakdownData?.passingScore ?? passingScore
    const isPassing = finalGrade !== null ? finalGrade >= effectivePassing : false
    const breakdownList: NodeGradeBreakdownDto[] = breakdownData?.breakdown || []

    const initials = studentName
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl max-h-[88vh] overflow-y-auto rounded-3xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl">
                <DialogHeader className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Badge className="bg-[#19303E] dark:bg-emerald-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-lg">
                            {periodName}
                        </Badge>
                        {breakdownData?.gradedWeightPercentage !== undefined && (
                            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                                <Calculator className="size-3 text-slate-400" />
                                {formatPercent(breakdownData.gradedWeightPercentage)} evaluado
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                        <Avatar className="size-11 border-2 border-slate-200 dark:border-slate-800 shrink-0">
                            {studentAvatar && <AvatarImage src={studentAvatar} alt={studentName} />}
                            <AvatarFallback className="font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <DialogTitle className="text-base font-black text-slate-900 dark:text-white">
                                {studentName}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-500">
                                {breakdownData?.schemeName || "Desglose matemático consolidado por ejes de evaluación"}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {isLoading ? (
                    <div className="py-14 flex flex-col items-center justify-center gap-2 text-slate-400">
                        <Loader2 className="size-7 animate-spin text-[#19303E] dark:text-emerald-400" />
                        <span className="text-xs font-medium">Calculando métricas y promedios en vivo...</span>
                    </div>
                ) : (
                    <div className="space-y-4 pt-2">
                        {/* BANNER DE NOTA DEFINITIVA */}
                        <div
                            className={`p-4 rounded-2xl border flex items-center justify-between shadow-xs transition-all ${
                                isPassing
                                    ? "bg-emerald-50/80 border-emerald-200 text-emerald-950 dark:bg-emerald-950/30 dark:border-emerald-800/80 dark:text-emerald-200"
                                    : "bg-red-50/80 border-red-200 text-red-950 dark:bg-red-950/30 dark:border-red-800/80 dark:text-red-200"
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                {isPassing ? (
                                    <div className="size-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 flex items-center justify-center shrink-0">
                                        <CheckCircle2 className="size-6 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                ) : (
                                    <div className="size-10 rounded-xl bg-red-100 dark:bg-red-900/60 flex items-center justify-center shrink-0">
                                        <XCircle className="size-6 text-red-600 dark:text-red-400" />
                                    </div>
                                )}
                                <div>
                                    <div className="text-xs font-black uppercase tracking-wider">
                                        Nota Definitiva del Periodo
                                    </div>
                                    <div className="text-[11px] opacity-80">
                                        {isPassing ? "Aprobó el periodo satisfactoriamente" : "Periodo en estado reprobado"} (Mínimo: {effectivePassing.toFixed(1)})
                                    </div>
                                </div>
                            </div>

                            <div className="text-3xl font-black tabular-nums">
                                {finalGrade !== null ? Number(finalGrade).toFixed(decimalPlaces) : "—"}
                            </div>
                        </div>

                        {breakdownData?.recovery && finalGrade !== null && (
                            <p className="text-sm text-muted-foreground">{recoveryText(breakdownData.recovery, Number(finalGrade), decimalPlaces)}.</p>
                        )}

                        {/* LISTA DEL DESGLOSE MATEMÁTICO */}
                        <div className="space-y-2.5">
                            <div className="flex items-center justify-between text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider px-0.5">
                                <span>Desglose por Eje de Evaluación y Actividad</span>
                                <span className="text-[10px] font-medium lowercase text-slate-400">
                                    {breakdownList.length} elementos
                                </span>
                            </div>

                            {breakdownList.length === 0 ? (
                                <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                                    No hay registros de actividades calificadas en este periodo aún.
                                </div>
                            ) : (
                                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                                    {breakdownList.map((item, idx) => {
                                        const isGroup = item.nodeType === "Group" || item.nodeType === 1
                                        const contribution = item.weightedContribution ?? item.contribution ?? null
                                        const score = item.score !== null && item.score !== undefined ? Number(item.score) : null
                                        const isGroupPassing = score !== null ? score >= effectivePassing : false

                                        if (isGroup) {
                                            return (
                                                <div
                                                    key={item.nodeId || idx}
                                                    className="p-3.5 bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-800/90 dark:to-slate-850 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs flex flex-col gap-2 mt-3 first:mt-0"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <div className="size-6 rounded-lg bg-[#19303E]/10 dark:bg-emerald-950/60 text-[#19303E] dark:text-emerald-400 flex items-center justify-center shrink-0">
                                                                <EjeIcon className="size-3.5" />
                                                            </div>
                                                            <span className="font-black text-xs text-slate-900 dark:text-white truncate">
                                                                {item.nodeName}
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center gap-1.5 shrink-0">
                                                            <Badge
                                                                variant="secondary"
                                                                className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border"
                                                            >
                                                                {item.globalWeightPercentage ?? item.weightPercentage ?? item.relativeWeightPercentage}% global
                                                            </Badge>

                                                            {score !== null && (
                                                                <Badge
                                                                    className={`text-[11px] font-black px-2 py-0.5 rounded-lg ${
                                                                        isGroupPassing
                                                                            ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                                                                            : "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-300 border-red-200 dark:border-red-800"
                                                                    }`}
                                                                >
                                                                    Promedio: {score.toFixed(decimalPlaces)}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Métricas secundarias del grupo: Hojas y Aporte Neto */}
                                                    <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/50 dark:border-slate-700/50 gap-1">
                                                        <div className="flex items-center gap-2">
                                                            {item.totalLeavesCount !== undefined && item.totalLeavesCount > 0 && (
                                                                <span className="inline-flex items-center gap-1 font-medium">
                                                                    <ActividadIcon className="size-3 text-slate-400" />
                                                                    {item.totalLeavesCount} {item.totalLeavesCount === 1 ? "actividad" : "actividades"}
                                                                </span>
                                                            )}
                                                            {item.averageLeafGlobalWeightPercentage !== undefined && item.averageLeafGlobalWeightPercentage > 0 && (
                                                                <span className="text-[10px] text-slate-400 font-medium">
                                                                    (~{Number(item.averageLeafGlobalWeightPercentage).toFixed(1)}% c/u)
                                                                </span>
                                                            )}
                                                        </div>

                                                        {contribution !== null && (
                                                            <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                                <TrendingUp className="size-3" />
                                                                +{Number(contribution).toFixed(2)} pts a la definitiva
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        }

                                        // Nodo Leaf (Actividad terminal)
                                        return (
                                            <div
                                                key={item.nodeId || idx}
                                                className="p-2.5 pl-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex items-center justify-between text-xs gap-3"
                                            >
                                                <div className="flex flex-col min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <ActividadIcon className="size-3 text-slate-400 shrink-0" />
                                                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                                            {item.nodeName}
                                                        </span>
                                                        {item.globalWeightPercentage !== undefined && (
                                                            <span className="text-[10px] text-slate-400 font-medium">
                                                                ({formatPercent(item.globalWeightPercentage)})
                                                            </span>
                                                        )}
                                                    </div>
                                                    {contribution !== null && (
                                                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium pl-4.5">
                                                            +{Number(contribution).toFixed(2)} pts
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2 shrink-0">
                                                    {item.isExcused ? (
                                                        <Badge className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 font-bold text-[10px] px-2 py-0.5">
                                                            EXONERADO
                                                        </Badge>
                                                    ) : (
                                                        <span
                                                            className={`font-black text-sm tabular-nums px-2 py-0.5 rounded-lg ${
                                                                score !== null
                                                                    ? score >= effectivePassing
                                                                        ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white"
                                                                        : "bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400"
                                                                    : "text-slate-400"
                                                            }`}
                                                        >
                                                            {score !== null ? score.toFixed(decimalPlaces) : "—"}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <DialogFooter className="pt-2">
                    <Button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className="w-full h-9 text-xs font-bold rounded-xl !bg-[#19303E] dark:!bg-emerald-600 !text-white cursor-pointer hover:opacity-90 transition-opacity"
                    >
                        Entendido
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

