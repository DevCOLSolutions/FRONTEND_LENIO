export interface BaseAcademicPeriod {
    id?: string
    name: string
    startDate?: string | null
    endDate?: string | null
    isClosed?: boolean
    weightPercentage?: number
    periodNumber?: number
}

/**
 * Determina si la fecha actual o una fecha objetivo cae dentro del rango [startDate, endDate] de un periodo.
 */
export function isPeriodActiveDate(
    period: { startDate?: string | null; endDate?: string | null },
    targetDate: Date = new Date()
): boolean {
    if (!period.startDate || !period.endDate) return false
    const year = targetDate.getFullYear()
    const month = String(targetDate.getMonth() + 1).padStart(2, "0")
    const day = String(targetDate.getDate()).padStart(2, "0")
    const todayStr = `${year}-${month}-${day}`
    const start = period.startDate.slice(0, 10)
    const end = period.endDate.slice(0, 10)
    return todayStr >= start && todayStr <= end
}

/**
 * Encuentra el periodo académico correspondiente a la fecha actual o más idóneo:
 * 1. Coincidencia exacta de fecha dentro del rango [startDate, endDate].
 * 2. Próximo periodo abierto (vigencia posterior a hoy y no cerrado).
 * 3. Primer periodo que no esté cerrado.
 * 4. Fallback al primer periodo de la lista.
 */
export function findCurrentAcademicPeriod<T extends BaseAcademicPeriod>(
    periods: T[],
    targetDate: Date = new Date()
): T | undefined {
    if (!periods || periods.length === 0) return undefined

    // 1. Coincidencia exacta de la fecha actual dentro de [startDate, endDate]
    const currentByDate = periods.find((p) => isPeriodActiveDate(p, targetDate))
    if (currentByDate) return currentByDate

    // 2. Si hoy es anterior a la fecha de fin y el periodo no está cerrado
    const year = targetDate.getFullYear()
    const month = String(targetDate.getMonth() + 1).padStart(2, "0")
    const day = String(targetDate.getDate()).padStart(2, "0")
    const todayStr = `${year}-${month}-${day}`

    const upcomingOpen = periods.find((p) => {
        if (!p.endDate) return false
        const end = p.endDate.slice(0, 10)
        return todayStr <= end && !p.isClosed
    })
    if (upcomingOpen) return upcomingOpen

    // 3. Fallback: primer periodo no cerrado, o el primero de la lista
    return periods.find((p) => !p.isClosed) || periods[0]
}
