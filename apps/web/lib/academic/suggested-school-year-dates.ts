import type { CalendarType } from "@/types/academic-year"

/**
 * Fechas que se sugieren al crear un año escolar, según cuándo suelen abrirse los años de cada calendario:
 * calendario A, desde mediados de enero hasta finales de noviembre del mismo año; calendario B, desde mediados de agosto
 * hasta mediados de junio del año siguiente. Es solo una sugerencia: la persona puede cambiarlas.
 * El año de inicio manda: un B que empieza en 2026 termina en 2027, y uno que empieza en 2027 termina en 2028.
 */

const MONDAY = 1
const FRIDAY = 5

function toIso(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${date.getFullYear()}-${month}-${day}`
}

/** Primer lunes que cae en la fecha dada o después (las clases arrancan en lunes). */
function firstMondayOnOrAfter(year: number, month: number, day: number): Date {
    const date = new Date(year, month - 1, day)
    date.setDate(date.getDate() + ((MONDAY - date.getDay() + 7) % 7))
    return date
}

/** Último viernes que cae en la fecha dada o antes (las clases cierran en viernes). */
function lastFridayOnOrBefore(year: number, month: number, day: number): Date {
    const date = new Date(year, month - 1, day)
    date.setDate(date.getDate() - ((date.getDay() - FRIDAY + 7) % 7))
    return date
}

export function suggestedSchoolYearDates(startYear: number, calendar: CalendarType): { startDate: string; endDate: string } {
    if (calendar === "B") {
        return {
            startDate: toIso(firstMondayOnOrAfter(startYear, 8, 15)),
            endDate: toIso(lastFridayOnOrBefore(startYear + 1, 6, 20)),
        }
    }
    return {
        startDate: toIso(firstMondayOnOrAfter(startYear, 1, 15)),
        endDate: toIso(lastFridayOnOrBefore(startYear, 11, 30)),
    }
}
