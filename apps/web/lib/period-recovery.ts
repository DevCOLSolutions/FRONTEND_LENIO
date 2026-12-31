import type { GradebookStudent } from "@/types/gradebook"
import type { PeriodRecovery, RecoveryRule } from "@/types/period-recovery"

/** Con cuánto queda, para mostrarlo antes de guardar. La que vale la calcula el servidor con la misma regla. */
export function resolveRecovery(original: number, score: number, passing: number, rule: RecoveryRule): number {
    return Math.max(original, rule === "UpToPassing" ? Math.min(score, passing) : score)
}

/** «Perdió con 2.0, sacó 4.5 en la recuperación y quedó en 3.0». */
export function recoveryText(recovery: PeriodRecovery, finalGrade: number, decimals: number): string {
    return `Perdió con ${recovery.originalGrade.toFixed(decimals)}, sacó ${recovery.score.toFixed(decimals)} en la recuperación y quedó en ${finalGrade.toFixed(decimals)}`
}

/**
 * Si se le puede registrar o corregir una recuperación: perdió el periodo y ya no falta nada por calificar. Antes de eso
 * la definitiva es parcial, y ofrecerla a mitad de periodo confunde. En uno cerrado, la definitiva ya es la final.
 */
export function canRecoverPeriod(student: GradebookStudent, passing: number, isPeriodClosed: boolean): boolean {
    if (student.recovery) return true
    if (student.finalGrade === null || student.finalGrade === undefined || student.finalGrade >= passing) return false
    const cells = student.cells ?? []
    const isComplete =
        cells.every((c) => c.isExcused || (c.score !== null && c.score !== undefined)) &&
        ((student.gradedWeightPercentage ?? 0) >= 100 || cells.some((c) => c.isExcused))
    return isPeriodClosed || isComplete
}

/** El valor de la casilla como nota dentro de la escala, o null si todavía no sirve. Acepta coma decimal. */
export function parseScore(text: string, min: number, max: number): number | null {
    const score = text.trim() === "" ? Number.NaN : Number(text.replace(",", "."))
    return score >= min && score <= max ? score : null
}
