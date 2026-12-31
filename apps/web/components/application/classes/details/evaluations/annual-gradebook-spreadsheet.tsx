"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { memo, useCallback, useMemo, useState } from "react"
import { Lock, Users } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { useAnnualGradebook } from "@/hooks/evaluations/use-annual-gradebook"
import { finalRecoveryPath } from "@/hooks/evaluations/use-period-recovery"
import type { AnnualGradebookStudentRow, AnnualStudentPeriodGrade } from "@/lib/annual-gradebook"
import { normalizeText } from "@/lib/normalizeText"
import type { AcademicPeriodDto } from "@/types/gradebook"
import { RecoveredMark } from "./recovered-mark"
import { RecoveryDialog } from "./dialogs/recovery-dialog"
import { StudentPeriodBreakdownDialog } from "./dialogs/student-period-breakdown-dialog"

interface AnnualGradebookSpreadsheetProps {
    classId: string
    periods: AcademicPeriodDto[]
    searchTerm?: string
    /** Quien solo consulta la clase no registra recuperaciones. */
    isReadOnly?: boolean
}

const PASSING_CLASS = "border-success/50 bg-success/10 text-success"
const FAILING_CLASS = "border-destructive/50 bg-destructive/10 text-destructive"

/** Alto máximo de la tabla: ocupa la pantalla y hace scroll por dentro, con encabezado y promedios fijos. */
const SCROLL_AREA = "max-h-[calc(100vh-22rem)] overflow-auto"

interface BreakdownTarget {
    studentId: string
    studentName: string
    studentAvatar?: string | null
    periodName: string
    schemeId: string
}

/** Una cifra del resumen: etiqueta pequeña y valor al lado. */
function SummaryItem({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "success" | "destructive" }) {
    return (
        <div className="flex items-baseline gap-2">
            <span className="text-xs text-muted-foreground">{label}</span>
            <span
                className={`text-sm font-semibold ${
                    tone === "success" ? "text-success" : tone === "destructive" ? "text-destructive" : "text-foreground"
                }`}
            >
                {value}
                {hint && <span className="ml-1 font-normal text-muted-foreground">{hint}</span>}
            </span>
        </div>
    )
}

interface RowProps {
    student: AnnualGradebookStudentRow
    index: number
    periods: AcademicPeriodDto[]
    passingScore: number
    decimals: number
    onOpenBreakdown: (student: AnnualGradebookStudentRow, grade: AnnualStudentPeriodGrade) => void
    /** Vacío mientras no se pueda registrar la recuperación final. */
    onOpenRecovery?: (student: AnnualGradebookStudentRow) => void
}

const StudentRow = memo(function StudentRow({ student, index, periods, passingScore, decimals, onOpenBreakdown, onOpenRecovery }: RowProps) {
    const annual = student.annualScore
    const level = student.performanceLevel

    return (
        <tr className="group border-b border-border last:border-b-0 hover:bg-muted/40">
            <td className="sticky left-0 z-10 min-w-64 max-w-72 border-r border-border bg-card px-3 py-2 group-hover:bg-muted">
                <div className="flex items-center gap-3">
                    <span className="w-5 shrink-0 text-right text-xs text-muted-foreground">{index + 1}</span>
                    <span className="truncate text-sm text-foreground" title={student.fullName}>
                        {student.fullName}
                    </span>
                </div>
            </td>

            {periods.map((period) => {
                const grade = student.periodGrades[String(period.id ?? "")]
                const score = grade?.score ?? null
                const canOpen = Boolean(grade?.schemeId)
                return (
                    <td key={period.id} className="min-w-28 border-r border-border px-2 py-2 text-center">
                        {score === null ? (
                            <span className="text-sm text-muted-foreground">–</span>
                        ) : (
                            <button
                                type="button"
                                disabled={!canOpen}
                                onClick={() => grade && onOpenBreakdown(student, grade)}
                                title={canOpen ? "Ver desglose de actividades" : undefined}
                                className={`inline-flex min-w-12 items-center justify-center gap-1 rounded-md border px-2 py-0.5 text-sm font-medium ${
                                    score >= passingScore ? PASSING_CLASS : FAILING_CLASS
                                } ${canOpen ? "cursor-pointer hover:brightness-95" : "cursor-default"}`}
                            >
                                {score.toFixed(decimals)}
                                <RecoveredMark recovery={grade?.recovery} finalGrade={score} decimals={decimals} />
                                {grade?.isClosed && <Lock className="size-3 opacity-60" />}
                            </button>
                        )}
                    </td>
                )
            })}

            <td className="min-w-32 border-r border-border bg-muted/30 px-2 py-2 text-center">
                {annual === null ? (
                    <span className="text-sm text-muted-foreground">–</span>
                ) : (
                    <span className={`inline-flex min-w-12 justify-center rounded-md border px-2 py-0.5 text-sm font-semibold ${student.isPassing ? PASSING_CLASS : FAILING_CLASS}`}>
                        {annual.toFixed(decimals)}
                        <RecoveredMark recovery={student.finalRecovery} finalGrade={annual} decimals={decimals} />
                    </span>
                )}
                {onOpenRecovery && annual !== null && (student.finalRecovery || !student.isPassing) && (
                    <button type="button" onClick={() => onOpenRecovery(student)} className="mx-auto mt-1 block text-xs text-primary hover:underline">
                        {student.finalRecovery ? "Editar" : "Recuperación"}
                    </button>
                )}
            </td>

            <td className="min-w-28 border-r border-border px-2 py-2 text-center">
                {level ? (
                    <Badge variant="outline" style={{ borderColor: level.colorHex, color: level.colorHex }}>
                        {level.name}
                    </Badge>
                ) : (
                    <span className="text-sm text-muted-foreground">–</span>
                )}
            </td>

            <td className="min-w-28 px-2 py-2 text-center">
                <Badge variant={annual === null ? "secondary" : student.isPassing ? "success" : "destructive"}>
                    {annual === null ? "En curso" : student.isPassing ? "Aprobado" : "Reprobado"}
                </Badge>
            </td>
        </tr>
    )
})

export function AnnualGradebookSpreadsheet({ classId, periods = [], searchTerm = "", isReadOnly = false }: AnnualGradebookSpreadsheetProps) {
    const { data, isLoading, isError } = useAnnualGradebook(classId)
    const [breakdown, setBreakdown] = useState<BreakdownTarget | null>(null)
    const [recovering, setRecovering] = useState<AnnualGradebookStudentRow | null>(null)

    const filtered = useMemo(() => {
        const students = data?.students ?? []
        const q = normalizeText(searchTerm.trim())
        if (!q) return students
        return students.filter((s) => normalizeText(`${s.fullName} ${s.studentCode ?? ""}`).includes(q))
    }, [data?.students, searchTerm])

    const openBreakdown = useCallback((student: AnnualGradebookStudentRow, grade: AnnualStudentPeriodGrade) => {
        if (!grade.schemeId) return
        setBreakdown({
            studentId: student.studentId,
            studentName: student.fullName,
            studentAvatar: student.avatarUrl,
            periodName: grade.periodName,
            schemeId: grade.schemeId,
        })
    }, [])

    if (isError) {
        return (
            <div className="mx-3 rounded-lg border border-border p-8 text-center">
                <p className="text-sm font-medium text-destructive">No se pudo cargar la sábana anual</p>
                <p className="mt-1 text-xs text-muted-foreground">Revisa tu conexión e intenta de nuevo.</p>
            </div>
        )
    }

    if (isLoading || !data) {
        return <LenioLoader area="evaluations" />
    }

    if (data.students.length === 0) {
        return (
            <div className="mx-3 flex flex-col items-center gap-2 rounded-lg border border-dashed border-border p-12 text-center">
                <Users className="size-8 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">Aún no hay estudiantes en esta clase</p>
                <p className="max-w-md text-xs text-muted-foreground">
                    Cuando matricules estudiantes y registres notas, aquí verás la definitiva de cada periodo y la anual.
                </p>
            </div>
        )
    }

    const { decimalPlaces, passingScore, stats, finalRecoveryRule } = data

    return (
        <div className="space-y-4 px-3">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 rounded-lg border border-border bg-card px-4 py-3">
                <SummaryItem
                    label="Promedio del curso"
                    value={data.annualClassAverage !== null ? data.annualClassAverage.toFixed(decimalPlaces) : "–"}
                />
                <SummaryItem label="Aprobación" value={`${stats.passingPercentage}%`} tone="success" />
                <SummaryItem label="Aprobando" value={String(stats.passingCount)} hint={`de ${stats.totalStudents}`} />
                <SummaryItem label="En riesgo" value={String(stats.failingCount)} tone={stats.failingCount > 0 ? "destructive" : undefined} />
            </div>

            <div className="overflow-hidden rounded-lg border border-border bg-card">
                <div className={SCROLL_AREA}>
                    <table className="w-full border-separate border-spacing-0 text-sm">
                        <thead>
                            <tr className="[&>th]:sticky [&>th]:top-0 [&>th]:z-20 [&>th]:border-b [&>th]:border-border [&>th]:bg-muted">
                                <th className="left-0 z-30 min-w-64 border-r border-border px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                                    Estudiante ({filtered.length})
                                </th>
                                {periods.map((period) => (
                                    <th key={period.id} className="min-w-28 border-r border-border px-2 py-2 text-center font-normal">
                                        <div className="flex items-center justify-center gap-1 text-xs font-medium text-foreground">
                                            {period.name}
                                            {period.isClosed && <Lock className="size-3 text-muted-foreground" />}
                                        </div>
                                        <div className="text-xs text-muted-foreground">{period.weightPercentage}%</div>
                                    </th>
                                ))}
                                <th className="min-w-32 border-r border-border px-2 py-2 text-center text-xs font-medium text-foreground">
                                    Definitiva anual
                                </th>
                                <th className="min-w-28 border-r border-border px-2 py-2 text-center text-xs font-medium text-foreground">
                                    Desempeño
                                </th>
                                <th className="min-w-28 px-2 py-2 text-center text-xs font-medium text-foreground">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={periods.length + 4} className="px-3 py-8 text-center text-sm text-muted-foreground">
                                        Ningún estudiante coincide con la búsqueda.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((student, i) => (
                                    <StudentRow
                                        key={student.studentId}
                                        student={student}
                                        index={i}
                                        periods={periods}
                                        passingScore={passingScore}
                                        decimals={decimalPlaces}
                                        onOpenBreakdown={openBreakdown}
                                        onOpenRecovery={finalRecoveryRule && !isReadOnly ? setRecovering : undefined}
                                    />
                                ))
                            )}
                        </tbody>
                        <tfoot>
                            <tr className="[&>td]:sticky [&>td]:bottom-0 [&>td]:z-20 [&>td]:border-t [&>td]:border-border [&>td]:bg-muted">
                                <td className="left-0 z-30 border-r border-border px-3 py-2 text-xs font-medium text-muted-foreground">
                                    Promedio del grupo
                                </td>
                                {periods.map((period) => {
                                    const avg = data.periodAverages[String(period.id ?? "")]
                                    return (
                                        <td key={period.id} className="border-r border-border px-2 py-2 text-center text-sm font-medium text-foreground">
                                            {avg !== null && avg !== undefined ? avg.toFixed(decimalPlaces) : "–"}
                                        </td>
                                    )
                                })}
                                <td className="border-r border-border px-2 py-2 text-center text-sm font-semibold text-foreground">
                                    {data.annualClassAverage !== null ? data.annualClassAverage.toFixed(decimalPlaces) : "–"}
                                </td>
                                <td colSpan={2} />
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {finalRecoveryRule && (
                <RecoveryDialog
                    scale={data}
                    rule={finalRecoveryRule}
                    path={finalRecoveryPath(classId)}
                    title="Recuperación final"
                    lost="el año en esta asignatura"
                    student={recovering && { id: recovering.studentId, fullName: recovering.fullName, grade: recovering.annualScore, recovery: recovering.finalRecovery }}
                    onClose={() => setRecovering(null)}
                />
            )}

            <StudentPeriodBreakdownDialog
                open={breakdown !== null}
                onOpenChange={(open) => !open && setBreakdown(null)}
                schemeId={breakdown?.schemeId}
                studentId={breakdown?.studentId}
                studentName={breakdown?.studentName}
                studentAvatar={breakdown?.studentAvatar}
                periodName={breakdown?.periodName}
                passingScore={passingScore}
                decimalPlaces={decimalPlaces}
            />
        </div>
    )
}
