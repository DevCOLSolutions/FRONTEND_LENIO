import type { CalendarType } from "@/types/academic-year"

/** Reglas del paso «Año escolar» del onboarding. Sin fechas ni años escritos a mano: todo parte del año actual que llega por parámetro. */

/** Años que se ofrecen como inicio del año escolar: el anterior, el actual y el siguiente. */
export function startYearOptions(currentYear: number): number[] {
    return [currentYear - 1, currentYear, currentYear + 1]
}

/**
 * Nombre con el que se identifica el año escolar: `2026` en calendario A, `2026-2027` en calendario B.
 * Es solo el nombre: el año escolar se ubica en el tiempo por su fecha de inicio.
 */
export function schoolYearName(startYear: number, calendar: CalendarType): string {
    return calendar === "B" ? `${startYear}-${startYear + 1}` : String(startYear)
}

/**
 * Etiqueta corta del año escolar para espacios angostos (por ejemplo el menú lateral): `26` en calendario A y `26-27` en B.
 * Devuelve `null` si el año no tiene calendario; en ese caso se muestra su nombre completo.
 */
export function schoolYearShortLabel(startYear: number, calendar: CalendarType | null | undefined): string | null {
    const twoDigits = (year: number) => String(year % 100).padStart(2, "0")
    if (calendar === "B") return `${twoDigits(startYear)}-${twoDigits(startYear + 1)}`
    if (calendar === "A") return twoDigits(startYear)
    return null
}

/** Las fechas son válidas si están las dos y el cierre no es anterior al inicio (formato AAAA-MM-DD). */
export function isValidSchoolYearRange(startDate: string, endDate: string): boolean {
    return Boolean(startDate) && Boolean(endDate) && endDate >= startDate
}
