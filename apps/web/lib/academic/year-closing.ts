import { issueText, type ReportCardIssue } from "@/lib/builderTemplate/report-card/course-report-cards"
import type { PeriodRecovery } from "@/types/period-recovery"

export interface YearIssue extends ReportCardIssue {
    /** Los periodos que esa clase no ha cerrado. */
    openPeriods: string[]
}

export interface YearSubject {
    name: string
    teacher: string | null
    /** Ya incluye la recuperación final. */
    score: number | null
    passing: boolean | null
    recovery: PeriodRecovery | null
}

export interface YearArea {
    name: string
    score: number | null
    level: string | null
    passing: boolean | null
    subjects: YearSubject[]
}

export interface YearStudent {
    id: string
    name: string
    areas: YearArea[]
}

/** Cómo termina el año cada estudiante de un curso. */
export interface CourseYearGrades {
    course: string
    academicYear: string
    decimals: number
    /** Faltan periodos por cerrar o clases por crear. */
    isDraft: boolean
    issues: YearIssue[]
    students: YearStudent[]
}

const list = new Intl.ListFormat("es", { type: "conjunction" })

/** «Inglés · Paula Vera» y qué le falta para tener la definitiva del año. */
export function yearIssueText(issue: YearIssue): { title: string; detail: string } {
    const { title, detail } = issueText(issue)
    if (issue.reason === "PeriodOpen") {
        return { title, detail: issue.openPeriods.length === 0 ? "No tiene periodos." : `Le falta cerrar: ${list.format(issue.openPeriods)}.` }
    }
    if (issue.reason === "WithoutGrade") {
        return { title, detail: issue.students === 1 ? "1 estudiante no tiene ninguna nota en el año." : `${issue.students} estudiantes no tienen ninguna nota en el año.` }
    }
    return { title, detail }
}

export const lostAreas = (student: YearStudent) => student.areas.filter((a) => a.passing === false)

/** Lo que le falta recuperar en las áreas que perdió. Si el área se aprueba con el promedio, no tiene que recuperar. */
export const subjectsToRecover = (student: YearStudent) => lostAreas(student).flatMap((a) => a.subjects).filter((s) => s.passing === false && !s.recovery)

/** El resumen de un estudiante para la lista. */
export function yearSummary(student: YearStudent): { text: string; variant: "success" | "destructive" | "secondary" } {
    const lost = lostAreas(student).length
    if (lost > 0) return { text: lost === 1 ? "Perdió 1 área" : `Perdió ${lost} áreas`, variant: "destructive" }
    if (student.areas.some((a) => a.passing === null)) return { text: "Faltan definitivas", variant: "secondary" }
    return { text: "Aprobó todas", variant: "success" }
}
