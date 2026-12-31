import type { ClassAnnualGradebookResponse, PerformanceLevelDto } from "@/types/gradebook"
import type { PeriodRecovery, RecoveryRule } from "@/types/period-recovery"

export interface AnnualStudentPeriodGrade {
    periodId: string
    periodName: string
    weightPercentage: number
    score: number | null
    isPassing: boolean
    isClosed: boolean
    schemeId: string | null
    recovery?: PeriodRecovery | null
}

export interface AnnualGradebookStudentRow {
    studentId: string
    fullName: string
    firstName: string
    lastName: string
    studentCode: string | null
    avatarUrl: string | null
    /** Notas por periodo, indexadas por el id del periodo. */
    periodGrades: Record<string, AnnualStudentPeriodGrade>
    annualScore: number | null
    finalRecovery?: PeriodRecovery | null
    isPassing: boolean
    /** Nivel de desempeño de la definitiva anual según la escala de la clase. */
    performanceLevel: PerformanceLevelDto | null
}

export interface AnnualGradebookData {
    students: AnnualGradebookStudentRow[]
    periodAverages: Record<string, number | null>
    annualClassAverage: number | null
    scaleMin: number
    scaleMax: number
    passingScore: number
    decimalPlaces: number
    stats: ClassAnnualGradebookResponse["stats"]
    /** Con todos los periodos cerrados se puede registrar la recuperación final. Vacía antes, o en un espacio personal. */
    finalRecoveryRule: RecoveryRule | null
}

/** Nivel de desempeño al que pertenece una nota, según los rangos de la escala de la clase. */
export function performanceLevelFor(score: number, levels: PerformanceLevelDto[]): PerformanceLevelDto | null {
    return levels.find((l) => score >= l.minScore && score <= l.maxScore) ?? null
}

/**
 * Adapta la sábana que ya consolida el backend (notas por periodo, definitiva anual, promedios y estadísticas) a la forma
 * que usa la tabla, y le agrega el nivel de desempeño según la escala de la clase.
 */
export function mapAnnualGradebook(response: ClassAnnualGradebookResponse, levels: PerformanceLevelDto[]): AnnualGradebookData {
    const periods = new Map(response.periods.map((p) => [p.id, p]))

    return {
        students: response.students.map((s) => ({
            studentId: s.studentId,
            fullName: s.fullName,
            firstName: s.firstName,
            lastName: s.lastName,
            studentCode: s.studentCode,
            avatarUrl: null,
            periodGrades: Object.fromEntries(
                s.periodGrades.map((g) => {
                    const period = periods.get(g.periodId)
                    return [
                        g.periodId,
                        {
                            periodId: g.periodId,
                            periodName: period?.name ?? "",
                            weightPercentage: period?.weightPercentage ?? 0,
                            score: g.score,
                            isPassing: g.isPassing,
                            isClosed: period?.isClosed ?? false,
                            schemeId: period?.schemeId ?? null,
                            ...(g.recovery && { recovery: g.recovery }),
                        },
                    ]
                })
            ),
            annualScore: s.annualScore,
            ...(s.finalRecovery && { finalRecovery: s.finalRecovery }),
            isPassing: s.isPassing,
            performanceLevel: s.annualScore === null ? null : performanceLevelFor(s.annualScore, levels),
        })),
        periodAverages: response.periodAverages,
        annualClassAverage: response.annualClassAverage,
        scaleMin: response.scaleMin,
        scaleMax: response.scaleMax,
        passingScore: response.passingScore,
        decimalPlaces: response.decimalPlaces,
        stats: response.stats,
        finalRecoveryRule: response.periods.length > 0 && response.periods.every((p) => p.isClosed) ? (response.recoveryRule ?? null) : null,
    }
}
