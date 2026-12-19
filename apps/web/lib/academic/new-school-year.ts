import type { AcademicYearStatus, CalendarType } from "@/types/academic-year"
import { schoolYearName } from "./onboarding-school-year"

/**
 * Solo puede haber un año escolar activo a la vez. Si ya hay uno, el nuevo nace en planeación y no se toca el activo:
 * la persona lo inicia cuando quiera desde sus acciones. Si no hay ninguno, el nuevo arranca activo.
 */
export function newSchoolYearStart(hasActiveYear: boolean): { status: AcademicYearStatus; isCurrentActive: boolean } {
    return hasActiveYear ? { status: "planning", isCurrentActive: false } : { status: "active", isCurrentActive: true }
}

/** Frase que explica por qué el año se llamará así, según el calendario elegido. Sin calendario, invita a elegir uno. */
export function schoolYearNameReason(startYear: number, calendar: CalendarType | ""): string {
    if (!calendar) return "Elige un calendario para ver cómo se llamará tu año escolar."
    const name = schoolYearName(startYear, calendar)
    return calendar === "B"
        ? `Tu año escolar se llamará ${name} porque el calendario B abarca dos años.`
        : `Tu año escolar se llamará ${name} porque el calendario A corre dentro de un mismo año.`
}
