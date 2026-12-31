import type { ReportCardArea, ReportCardData } from "./report-card-data"
import type { IssuedReportCards } from "./issued-report-cards"
import { schoolVariables, type ReportCardSchool } from "./report-card-variables"

/** Lo que falta para que los boletines de un curso estén completos. */
export interface ReportCardIssue {
    reason: "PeriodOpen" | "NoClass" | "WithoutGrade"
    subject: string
    teacher: string | null
    students: number
}

export interface StudentReportCard {
    id: string
    name: string
    document: string | null
    average: number | null
    rank: { position: number; total: number } | null
    areas: ReportCardArea[]
}

/** Lo común a todos los boletines de un curso en un periodo. */
export interface ReportCardHeader {
    course: string
    director: string | null
    academicYear: string
    period: string
    previousPeriods: string[]
    decimals: number
    scale: ReportCardData["scale"]
}

/** Los boletines de un curso en un periodo, como los entrega el servidor. */
export interface CourseReportCards extends ReportCardHeader {
    /** Alguna clase no ha cerrado el periodo: sus notas van vacías. */
    isDraft: boolean
    issues: ReportCardIssue[]
    students: StudentReportCard[]
    issued: IssuedReportCards
}

/** «Periodo 1» no cabe en una columna de notas: queda «P1». */
const shortPeriod = (name: string) => name.replace(/^periodo\s+(?=\d+$)/i, "P")

export const reportCardDataOf = (cards: ReportCardHeader, student: StudentReportCard): ReportCardData => ({
    period: cards.period,
    previousPeriods: cards.previousPeriods.map(shortPeriod),
    decimals: cards.decimals,
    scale: cards.scale,
    areas: student.areas,
    average: student.average,
    rank: student.rank,
})

export const reportCardVariablesOf = (
    cards: ReportCardHeader, student: StudentReportCard, workspace: ReportCardSchool | null | undefined, today: string
): Record<string, string> => ({
    ...schoolVariables(workspace),
    estudiante: student.name,
    documento: student.document ?? "",
    curso: cards.course,
    director: cards.director ?? "",
    periodo: cards.period,
    anio: cards.academicYear,
    fecha: today,
})

/** «Inglés · Paula Vera» y qué le falta. */
export function issueText({ reason, subject, teacher, students }: ReportCardIssue): { title: string; detail: string } {
    const title = teacher ? `${subject} · ${teacher}` : subject
    if (reason === "PeriodOpen") return { title, detail: teacher ? "No ha cerrado el periodo." : "No tiene docente y no ha cerrado el periodo." }
    if (reason === "NoClass") return { title, detail: "Está en el plan de estudios, pero el curso no tiene esta clase." }
    return { title, detail: students === 1 ? "Cerró el periodo, pero 1 estudiante quedó sin nota." : `Cerró el periodo, pero ${students} estudiantes quedaron sin nota.` }
}
