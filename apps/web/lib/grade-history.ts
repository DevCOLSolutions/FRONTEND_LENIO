import { CAPACITY_LABEL } from "@/lib/quality"
import type { GradeChange } from "@/types/grade-history"

const CAPACITY: Record<string, string> = {
    Teacher: "Docente",
    Rector: "Rectoría",
    Coordinator: "Coordinación",
    Owner: CAPACITY_LABEL.Owner,
    Administrator: CAPACITY_LABEL.Administrator,
}

/** «Ana Ruiz · Docente». */
export function changedByText(change: Pick<GradeChange, "changedBy" | "capacity">): string {
    return [change.changedBy, CAPACITY[change.capacity]].filter(Boolean).join(" · ")
}

/** La nota como la ve el docente en su planilla. Sin nota, «sin nota». */
export function gradeText(score: number | null, isExcused: boolean, decimals: number): string {
    if (isExcused) return "excusado"
    return score === null ? "sin nota" : score.toFixed(decimals)
}
