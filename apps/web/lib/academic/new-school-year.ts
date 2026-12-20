import type { AcademicYearStatus, CalendarType } from "@/types/academic-year"
import { schoolYearName } from "./onboarding-school-year"

/**
 * Un año escolar siempre nace en planeación: no se abre por defecto ni toca el año activo. Se activa solo cuando recibe su primera clase
 * (si el espacio no tiene ya otro año activo) o cuando la persona lo inicia a mano.
 */
export const NEW_SCHOOL_YEAR_START: { status: AcademicYearStatus; isCurrentActive: boolean } = { status: "planning", isCurrentActive: false }

/** Frase que explica por qué el año se llamará así, según el calendario elegido. Sin calendario, invita a elegir uno. */
export function schoolYearNameReason(startYear: number, calendar: CalendarType | ""): string {
    if (!calendar) return "Elige un calendario para ver cómo se llamará tu año escolar."
    const name = schoolYearName(startYear, calendar)
    return calendar === "B"
        ? `Tu año escolar se llamará ${name} porque el calendario B abarca dos años.`
        : `Tu año escolar se llamará ${name} porque el calendario A corre dentro de un mismo año.`
}
