import { schoolYearName } from "@/lib/academic/onboarding-school-year"
import { suggestedSchoolYearDates } from "@/lib/academic/suggested-school-year-dates"
import type { CalendarType } from "@/types/academic-year"
import type { OpenYear } from "@/types/academic-structure"

/** Los números se guardan como texto mientras se escriben. */
export interface DraftPeriod {
    name: string
    startDate: string
    endDate: string
    weight: string
}

export interface DraftYear {
    /** Un año que el colegio ya creó. Vacío si el asistente crea uno nuevo. */
    existingId: string | null
    startYear: number
    calendar: CalendarType
    name: string
    startDate: string
    endDate: string
    periods: DraftPeriod[]
}

const DAY = 86_400_000
const MONDAY = 1
const toDay = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY
const toIso = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)

export const parseDecimal = (text: string): number => (text.trim() === "" ? NaN : Number(text.trim().replace(",", ".")))

/** Reparte el año en periodos de semanas completas y con el mismo peso; lo que sobra queda en el último. */
export function splitPeriods(startDate: string, endDate: string, count: number): DraftPeriod[] {
    if (!startDate || !endDate || endDate <= startDate) return []
    const start = toDay(startDate)
    const end = toDay(endDate)
    const weeks = (end - start + 1) / 7
    const startOf = (i: number) => start + Math.round((weeks * i) / count) * 7
    // Si el año empieza en lunes, cada periodo cierra el viernes.
    const rest = new Date(start * DAY).getUTCDay() === MONDAY ? 3 : 1
    const weight = Math.floor(10000 / count) / 100
    return Array.from({ length: count }, (_, i) => ({
        name: `Periodo ${i + 1}`,
        startDate: toIso(startOf(i)),
        endDate: i === count - 1 ? endDate : toIso(startOf(i + 1) - rest),
        weight: String(i === count - 1 ? Math.round((100 - weight * (count - 1)) * 100) / 100 : weight),
    }))
}

export function newYear(startYear: number, calendar: CalendarType, periodCount: number): DraftYear {
    const dates = suggestedSchoolYearDates(startYear, calendar)
    return {
        existingId: null,
        startYear,
        calendar,
        name: schoolYearName(startYear, calendar),
        ...dates,
        periods: splitPeriods(dates.startDate, dates.endDate, periodCount),
    }
}

export function fromOpenYear(year: OpenYear, periodCount: number): DraftYear {
    return {
        existingId: year.id,
        startYear: Number(year.startDate.slice(0, 4)),
        calendar: year.startDate.slice(0, 4) === year.endDate.slice(0, 4) ? "A" : "B",
        name: year.name,
        startDate: year.startDate,
        endDate: year.endDate,
        periods:
            year.periods.length > 0
                ? year.periods.map((p) => ({ name: p.name, startDate: p.startDate, endDate: p.endDate, weight: String(p.weightPercentage) }))
                : splitPeriods(year.startDate, year.endDate, periodCount),
    }
}

/** A final de año ya se está preparando el siguiente. */
export const defaultStartYear = (today: Date): number => today.getFullYear() + (today.getMonth() >= 9 ? 1 : 0)

export function yearProblem(year: DraftYear): string | null {
    if (!year.startDate || !year.endDate || year.endDate <= year.startDate) return "El cierre del año va después del inicio."
    if (year.periods.length === 0) return "Elige cuántos periodos tiene el año."
    for (const [i, p] of year.periods.entries()) {
        if (!p.name.trim()) return `Escribe el nombre del periodo ${i + 1}.`
        if (!p.startDate || !p.endDate || p.endDate <= p.startDate) return `En «${p.name}», el cierre va después del inicio.`
        if (p.startDate < year.startDate || p.endDate > year.endDate) return `«${p.name}» se sale de las fechas del año lectivo.`
        const previous = year.periods[i - 1]
        if (previous && p.startDate <= previous.endDate) return `«${p.name}» se cruza con «${previous.name}».`
        if (!(parseDecimal(p.weight) > 0)) return `Escribe el peso de «${p.name}».`
    }
    const total = Math.round(year.periods.reduce((sum, p) => sum + parseDecimal(p.weight), 0) * 100) / 100
    return total === 100 ? null : `Los pesos suman ${String(total).replace(".", ",")} %. Deben sumar 100 %.`
}
