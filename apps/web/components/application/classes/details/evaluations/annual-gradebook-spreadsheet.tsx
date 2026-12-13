"use client"

import React, { useState, useMemo } from "react"
import {
    AcademicPeriodDto,
    GradebookStudent,
} from "@/types/gradebook"
import {
    useAnnualGradebook,
    AnnualGradebookStudentRow,
    AnnualStudentPeriodGrade,
} from "@/hooks/evaluations/use-annual-gradebook"
import { StudentPeriodBreakdownDialog } from "./dialogs/student-period-breakdown-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import {
    Award,
    TrendingUp,
    Users,
    Lock,
    CheckCircle2,
    XCircle,
    Sparkles,
    Calendar,
    ChevronRight,
    Loader2,
} from "lucide-react"

interface AnnualGradebookSpreadsheetProps {
    classId: string
    periods: AcademicPeriodDto[]
    searchTerm?: string
}

export function AnnualGradebookSpreadsheet({
    classId,
    periods = [],
    searchTerm = "",
}: AnnualGradebookSpreadsheetProps) {
    const { data: annualData, isLoading, error } = useAnnualGradebook(classId, periods)

    // Estado para el modal de desglose individual de un estudiante en un periodo
    const [selectedStudentForBreakdown, setSelectedStudentForBreakdown] = useState<{
        studentId: string
        studentName: string
        studentAvatar?: string | null
        periodId: string
        periodName: string
        schemeId?: string | null
    } | null>(null)
    const [isBreakdownOpen, setIsBreakdownOpen] = useState(false)

    // Filtrar estudiantes por término de búsqueda
    const filteredStudents = useMemo(() => {
        const list = annualData?.students || []
        if (!searchTerm.trim()) return list
        const lower = searchTerm.toLowerCase().trim()
        return list.filter(
            (s) =>
                s.fullName.toLowerCase().includes(lower) ||
                s.firstName.toLowerCase().includes(lower) ||
                s.lastName.toLowerCase().includes(lower) ||
                (s.studentCode && s.studentCode.toLowerCase().includes(lower))
        )
    }, [annualData?.students, searchTerm])

    const handleOpenBreakdown = (
        student: AnnualGradebookStudentRow,
        pGrade?: AnnualStudentPeriodGrade
    ) => {
        if (!pGrade?.schemeId) return
        setSelectedStudentForBreakdown({
            studentId: student.studentId,
            studentName: student.fullName,
            studentAvatar: student.avatarUrl,
            periodId: pGrade.periodId,
            periodName: pGrade.periodName,
            schemeId: pGrade.schemeId,
        })
        setIsBreakdownOpen(true)
    }

    if (isLoading) {
        return (
            <div className="w-full py-24 flex flex-col items-center justify-center gap-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 shadow-xs">
                <Loader2 className="size-8 animate-spin text-primary" />
                <div className="text-center space-y-1">
                    <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        Consolidando Sábana Anual...
                    </h3>
                    <p className="text-xs text-slate-400">
                        Consultando las notas definitivas de todos los periodos académicos.
                    </p>
                </div>
            </div>
        )
    }

    if (!annualData || annualData.students.length === 0) {
        return (
            <div className="w-full py-16 text-center border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 shadow-xs p-6 space-y-2">
                <Users className="size-10 text-slate-400 mx-auto" />
                <h3 className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    No se encontraron estudiantes
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Verifica que la clase tenga estudiantes matriculados y periodos académicos configurados.
                </p>
            </div>
        )
    }

    const scaleDecimals = annualData.decimalPlaces ?? 1
    const passingScore = annualData.passingScore ?? 3.0

    return (
        <TooltipProvider delayDuration={150}>
            <div className="w-full space-y-4">
                {/* TARJETAS RESUMEN DE RENDIMIENTO ANUAL */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {/* Promedio General Anual */}
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
                        <div className="space-y-0.5">
                            <div className="text-[11px] font-medium text-slate-500">Promedio Anual del Curso</div>
                            <div className="text-2xl font-black text-slate-900 dark:text-white">
                                {annualData.annualClassAverage !== null
                                    ? annualData.annualClassAverage.toFixed(scaleDecimals)
                                    : "—"}
                            </div>
                        </div>
                        <div className="size-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                            <TrendingUp className="size-5" />
                        </div>
                    </div>

                    {/* % Aprobación Anual */}
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
                        <div className="space-y-0.5">
                            <div className="text-[11px] font-medium text-slate-500">Tasa de Aprobación</div>
                            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                {annualData.stats.passingPercentage}%
                            </div>
                        </div>
                        <div className="size-10 rounded-lg bg-warning-subtle text-warning flex items-center justify-center">
                            <Award className="size-5" />
                        </div>
                    </div>

                    {/* Estudiantes Aprobados */}
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
                        <div className="space-y-0.5">
                            <div className="text-[11px] font-medium text-slate-500">Estudiantes Aprobando</div>
                            <div className="text-2xl font-black text-slate-900 dark:text-white">
                                {annualData.stats.passingCount} <span className="text-xs text-slate-400 font-medium">/ {annualData.stats.totalStudents}</span>
                            </div>
                        </div>
                        <div className="size-10 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
                            <CheckCircle2 className="size-5" />
                        </div>
                    </div>

                    {/* Estudiantes en Riesgo */}
                    <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
                        <div className="space-y-0.5">
                            <div className="text-[11px] font-medium text-slate-500">En Riesgo / Reprobando</div>
                            <div className="text-2xl font-black text-red-600 dark:text-red-400">
                                {annualData.stats.failingCount}
                            </div>
                        </div>
                        <div className="size-10 rounded-lg bg-red-500/10 text-red-600 flex items-center justify-center">
                            <XCircle className="size-5" />
                        </div>
                    </div>
                </div>

                {/* TABLA SÁBANA ANUAL */}
                <div className="w-full overflow-hidden border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 shadow-xs">
                    <div className="overflow-x-auto overflow-y-auto relative max-h-[calc(100vh-320px)] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2.5 [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar-track]:bg-muted/20 [&::-webkit-scrollbar-thumb]:bg-muted-foreground/40 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/70">
                        <table className="w-full border-collapse text-left border-spacing-0">
                            {/* CABECERA */}
                            <thead className="sticky top-0 z-30 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-xs">
                                <tr>
                                    <th className="sticky left-0 z-40 w-72 min-w-[280px] max-w-[280px] p-3 text-xs font-black text-slate-800 dark:text-slate-200 border-r border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                                        <span>Estudiante ({filteredStudents.length})</span>
                                    </th>

                                    {/* Columnas de los Periodos Académicos */}
                                    {periods.map((period) => (
                                        <th
                                            key={period.id}
                                            className="w-32 min-w-[120px] p-3 text-center text-xs font-black text-slate-800 dark:text-slate-200 border-r border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/90"
                                        >
                                            <div className="flex flex-col items-center justify-center gap-1">
                                                <div className="flex items-center gap-1">
                                                    <span>{period.name}</span>
                                                    {period.isClosed && (
                                                        <Lock className="size-3 text-warning shrink-0" />
                                                    )}
                                                </div>
                                                <Badge
                                                    variant="secondary"
                                                    className="text-[10px] font-medium px-1.5 py-0 h-4 bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                                                >
                                                    {period.weightPercentage}%
                                                </Badge>
                                            </div>
                                        </th>
                                    ))}

                                    {/* Columna: Definitiva Anual */}
                                    <th className="w-36 min-w-[130px] p-3 text-center text-xs font-black text-slate-900 dark:text-white border-r border-b border-slate-200 dark:border-slate-800 bg-emerald-500/10">
                                        <div className="flex flex-col items-center justify-center gap-1">
                                            <span>Definitiva Anual</span>
                                            <Badge className="bg-emerald-600 text-white text-[9px] font-medium px-1.5 py-0 h-4">
                                                Acumulado
                                            </Badge>
                                        </div>
                                    </th>

                                    {/* Columna: Estado Académico */}
                                    <th className="w-28 min-w-[100px] p-3 text-center text-xs font-black text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800">
                                        <span>Estado</span>
                                    </th>
                                </tr>
                            </thead>

                            {/* CUERPO DE ESTUDIANTES */}
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                {filteredStudents.map((student, sIdx) => {
                                    const initials = `${student.firstName?.[0] || ""}${student.lastName?.[0] || ""}`.toUpperCase() || "E"
                                    const hasAnnualScore = student.annualScore !== null && student.annualScore !== undefined
                                    const isPassingAnnual = hasAnnualScore && (student.annualScore as number) >= passingScore

                                    return (
                                        <tr
                                            key={student.studentId || sIdx}
                                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                                        >
                                            {/* Columna Fija: Información del Estudiante */}
                                            <td className="sticky left-0 z-20 w-72 min-w-[280px] max-w-[280px] p-0 border-r border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                                                <div className="flex items-center gap-2.5 px-3 h-12">
                                                    <span className="text-[11px] font-mono text-slate-400 w-5 text-right shrink-0">
                                                        {sIdx + 1}
                                                    </span>

                                                    <Avatar className="size-6 shrink-0 border border-slate-200 dark:border-slate-800">
                                                        {student.avatarUrl && (
                                                            <AvatarImage src={student.avatarUrl} alt={student.fullName} />
                                                        )}
                                                        <AvatarFallback className="text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                                            {initials}
                                                        </AvatarFallback>
                                                    </Avatar>

                                                    <div className="flex flex-col min-w-0">
                                                        <span
                                                            className="text-xs font-semibold text-slate-900 dark:text-white truncate"
                                                            title={student.fullName}
                                                        >
                                                            {student.lastName
                                                                ? `${student.lastName}, ${student.firstName}`
                                                                : student.fullName}
                                                        </span>
                                                        {student.studentCode && (
                                                            <span className="text-[10px] text-slate-400 font-mono leading-none">
                                                                {student.studentCode}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Celdas de Notas de cada Periodo */}
                                            {periods.map((period, pIdx) => {
                                                const pId = String(period.id || pIdx)
                                                const pGrade = student.periodGrades[pId]
                                                const score = pGrade?.score ?? null
                                                const hasScore = score !== null && score !== undefined
                                                const isPassing = hasScore && score >= passingScore

                                                return (
                                                    <td
                                                        key={pId}
                                                        className="w-32 min-w-[120px] p-2 text-center border-r border-b border-slate-200 dark:border-slate-800"
                                                    >
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleOpenBreakdown(student, pGrade)}
                                                                    disabled={!pGrade?.schemeId}
                                                                    className={`px-3 py-1 rounded-lg text-xs font-black transition-all inline-flex items-center justify-center gap-1 ${
                                                                        hasScore
                                                                            ? isPassing
                                                                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 hover:scale-105"
                                                                                : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800 hover:scale-105"
                                                                            : "text-slate-300 dark:text-slate-700 font-medium"
                                                                    } ${pGrade?.schemeId ? "cursor-pointer" : "cursor-default"}`}
                                                                >
                                                                    <span>{hasScore ? score.toFixed(scaleDecimals) : "—"}</span>
                                                                    {pGrade?.isClosed && (
                                                                        <Lock className="size-2.5 opacity-60" />
                                                                    )}
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent
                                                                side="top"
                                                                className="p-2.5 text-xs bg-slate-900 text-white rounded-lg space-y-1 z-50 text-left"
                                                            >
                                                                <div className="font-medium">{student.fullName}</div>
                                                                <div className="text-slate-300 text-[11px]">
                                                                    {period.name}: {hasScore ? `Definitiva ${score.toFixed(scaleDecimals)}` : "Sin calificar"}
                                                                </div>
                                                                {pGrade?.schemeId && (
                                                                    <div className="text-[10px] text-emerald-400 italic pt-0.5">
                                                                        💡 Clic para ver desglose de actividades
                                                                    </div>
                                                                )}
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </td>
                                                )
                                            })}

                                            {/* Celda: Definitiva Anual Ponderada */}
                                            <td className="w-36 min-w-[130px] p-2 text-center border-r border-b border-slate-200 dark:border-slate-800 bg-emerald-50/20 dark:bg-emerald-950/10">
                                                <div
                                                    className={`px-3 py-1 rounded-lg text-sm font-black inline-block shadow-2xs ${
                                                        hasAnnualScore
                                                            ? isPassingAnnual
                                                                ? "bg-emerald-600 text-white dark:bg-emerald-500"
                                                                : "bg-red-600 text-white dark:bg-red-500"
                                                            : "bg-slate-100 text-slate-400 dark:bg-slate-800"
                                                    }`}
                                                >
                                                    {hasAnnualScore
                                                        ? (student.annualScore as number).toFixed(scaleDecimals)
                                                        : "—"}
                                                </div>
                                            </td>

                                            {/* Celda: Estado */}
                                            <td className="w-28 min-w-[100px] p-2 text-center border-b border-slate-200 dark:border-slate-800">
                                                <Badge
                                                    variant="secondary"
                                                    className={`text-[10px] font-medium px-2 py-0.5 rounded-lg ${
                                                        hasAnnualScore
                                                            ? isPassingAnnual
                                                                ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                                                                : "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-300"
                                                            : "bg-slate-100 text-slate-500 dark:bg-slate-800 text-slate-400"
                                                    }`}
                                                >
                                                    {hasAnnualScore
                                                        ? isPassingAnnual
                                                            ? "Aprobado"
                                                            : "Reprobado"
                                                        : "En curso"}
                                                </Badge>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>

                            {/* PIE DE TABLA: PROMEDIOS GENERALES POR PERIODO */}
                            <tfoot className="sticky bottom-0 z-20 bg-slate-100 dark:bg-slate-900 border-t-2 border-slate-300 dark:border-slate-700 font-medium text-xs">
                                <tr>
                                    <td className="sticky left-0 z-30 w-72 min-w-[280px] max-w-[280px] p-3 text-xs font-black text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                                        <span>Promedio del Grupo</span>
                                    </td>

                                    {periods.map((period, pIdx) => {
                                        const pId = String(period.id || pIdx)
                                        const pAvg = annualData.periodAverages[pId]
                                        return (
                                            <td
                                                key={pId}
                                                className="w-32 min-w-[120px] p-2 text-center text-xs font-black text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800"
                                            >
                                                {pAvg !== null && pAvg !== undefined
                                                    ? pAvg.toFixed(scaleDecimals)
                                                    : "—"}
                                            </td>
                                        )
                                    })}

                                    {/* Promedio General Anual */}
                                    <td className="w-36 min-w-[130px] p-2 text-center text-sm font-black text-emerald-700 dark:text-emerald-400 border-r border-slate-200 dark:border-slate-800 bg-emerald-500/10">
                                        {annualData.annualClassAverage !== null
                                            ? annualData.annualClassAverage.toFixed(scaleDecimals)
                                            : "—"}
                                    </td>

                                    <td className="w-28 min-w-[100px] p-2 text-center text-xs text-slate-400">
                                        —
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>

                {/* MODAL DE DESGLOSE INDIVIDUAL DE UN ALUMNO EN UN PERIODO */}
                <StudentPeriodBreakdownDialog
                    open={isBreakdownOpen}
                    onOpenChange={setIsBreakdownOpen}
                    schemeId={selectedStudentForBreakdown?.schemeId}
                    studentId={selectedStudentForBreakdown?.studentId}
                    studentName={selectedStudentForBreakdown?.studentName}
                    studentAvatar={selectedStudentForBreakdown?.studentAvatar}
                    periodName={selectedStudentForBreakdown?.periodName}
                    passingScore={passingScore}
                    decimalPlaces={scaleDecimals}
                />
            </div>
        </TooltipProvider>
    )
}
