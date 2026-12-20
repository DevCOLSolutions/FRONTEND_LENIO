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
 * Etiqueta corta del año escolar para espacios angostos (por ejemplo el menú lateral). Sale del nombre del año:
 * `2026` → `26` y `2026-2027` → `26-27`. Si el nombre tiene otro formato, usa los dos últimos dígitos del año de inicio.
 */
export function schoolYearShortLabel(name: string, startYear: number): string {
    const twoDigits = (year: number | string) => String(year).slice(-2).padStart(2, "0")
    const range = /^(\d{4})\s*-\s*(\d{4})$/.exec(name.trim())
    if (range) return `${twoDigits(range[1]!)}-${twoDigits(range[2]!)}`
    return twoDigits(/^\d{4}$/.test(name.trim()) ? name.trim() : startYear)
}

/** Las fechas son válidas si están las dos y el cierre no es anterior al inicio (formato AAAA-MM-DD). */
export function isValidSchoolYearRange(startDate: string, endDate: string): boolean {
    return Boolean(startDate) && Boolean(endDate) && endDate >= startDate
}
