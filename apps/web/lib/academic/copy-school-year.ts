import type { AcademicYear } from "@/types/academic-year"
import { schoolYearName } from "./onboarding-school-year"
import { suggestedSchoolYearDates } from "./suggested-school-year-dates"

export interface CopyYearDraft {
    name: string
    startDate: string
    endDate: string
}

/** El año que sigue: mismo calendario, con el nombre y las fechas que suele tener. */
export function nextYearDraft(year: Pick<AcademicYear, "startDate" | "endDate">): CopyYearDraft {
    const startYear = Number(year.startDate.slice(0, 4))
    const calendar = Number(year.endDate.slice(0, 4)) > startYear ? "B" : "A"
    return { name: schoolYearName(startYear + 1, calendar), ...suggestedSchoolYearDates(startYear + 1, calendar) }
}

export interface CopyYearResult {
    academicYearId: string
    yearName: string
    periods: number
    subjects: number
    courses: number
    areas: number
    classes: number
}

export function copiedText({ courses, classes }: Pick<CopyYearResult, "courses" | "classes">): string {
    return `Quedó en planeación con ${courses} ${courses === 1 ? "curso" : "cursos"} y ${classes} ${classes === 1 ? "clase" : "clases"} sin docente.`
}
