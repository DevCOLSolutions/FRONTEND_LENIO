/** Mínimo que se necesita de un periodo académico para saber si es el actual. */
export interface PeriodLike {
    id?: string
    name: string
    /** "YYYY-MM-DD" */
    startDate?: string | null
    /** "YYYY-MM-DD" */
    endDate?: string | null
    isClosed?: boolean
}

export type PeriodStatus<T extends PeriodLike = PeriodLike> =
    | { kind: "current"; period: T }
    /** Hoy cae entre dos periodos (p. ej. vacaciones) */
    | { kind: "between"; next: T }
    | { kind: "before"; next: T }
    | { kind: "after"; last: T }
    /** Ningún periodo tiene fechas, así que no se puede saber */
    | { kind: "unknown" }

/** Fecha de hoy en la zona horaria del navegador, como "YYYY-MM-DD". */
export function todayLocal(): string {
    const d = new Date()
    const pad = (n: number) => String(n).padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Los formatos "YYYY-MM-DD" se comparan bien como texto; si trae hora se descarta. */
const day = (value: string) => value.slice(0, 10)

type Dated<T extends PeriodLike> = T & { startDate: string; endDate: string }

function dated<T extends PeriodLike>(periods: T[]): Dated<T>[] {
    return periods
        .filter((p): p is Dated<T> => !!p.startDate && !!p.endDate)
        .sort((a, b) => day(a.startDate).localeCompare(day(b.startDate)))
}

function pick<T extends PeriodLike>(list: Dated<T>[], today: string): PeriodStatus<T> {
    const current = list.find((p) => day(p.startDate) <= today && today <= day(p.endDate))
    if (current) return { kind: "current", period: current }
    const next = list.find((p) => day(p.startDate) > today)
    if (next) return { kind: list.some((p) => day(p.endDate) < today) ? "between" : "before", next }
    const last = list[list.length - 1]
    return last ? { kind: "after", last } : { kind: "unknown" }
}

/** Dónde está hoy respecto a los periodos del año: en uno, entre dos, antes del primero o después del último. */
export function getPeriodStatus<T extends PeriodLike>(periods: T[] | undefined, today: string): PeriodStatus<T> {
    return pick(dated(periods ?? []), today)
}

/**
 * Periodo que se sugiere al crear algo nuevo (p. ej. una tarea ligada a la planilla). Solo cuentan los periodos
 * abiertos: el que contiene hoy; si no hay, el próximo; y si ya pasaron todos, el último que siga abierto.
 */
export function suggestPeriod<T extends PeriodLike>(periods: T[] | undefined, today: string): T | undefined {
    const status = pick(dated((periods ?? []).filter((p) => !p.isClosed)), today)
    switch (status.kind) {
        case "current":
            return status.period
        case "between":
        case "before":
            return status.next
        case "after":
            return status.last
        default:
            return undefined
    }
}

/** "2026-07-15" → "15 jul 2026", sin pasar por UTC (evita que el día se corra). */
export function formatPeriodDate(value: string): string {
    const [y, m, d] = day(value).split("-").map(Number)
    return new Date(y!, (m ?? 1) - 1, d ?? 1).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })
}

/**
 * Valida las fechas de los periodos de una clase: ambas o ninguna, el cierre no puede ser anterior al inicio
 * dos periodos no pueden cruzarse y, si se conoce, deben caer dentro del año escolar.
 * Devuelve el error de cada periodo (por id) que tenga alguno.
 */
export function validatePeriodDates<T extends PeriodLike & { id?: string }>(
    periods: T[],
    academicYear?: { startDate?: string | null; endDate?: string | null }
): Record<string, string> {
    const errors: Record<string, string> = {}
    const key = (p: T) => p.id ?? p.name
    const complete: Dated<T>[] = []
    for (const p of periods) {
        if (!!p.startDate !== !!p.endDate) errors[key(p)] = "Completa la fecha de inicio y la de cierre"
        else if (p.startDate && p.endDate) {
            if (day(p.endDate) < day(p.startDate)) errors[key(p)] = "El cierre no puede ser anterior al inicio"
            else if (academicYear?.startDate && day(p.startDate) < day(academicYear.startDate)) errors[key(p)] = `Debe iniciar desde el ${formatPeriodDate(academicYear.startDate)}, cuando empieza el año escolar`
            else if (academicYear?.endDate && day(p.endDate) > day(academicYear.endDate)) errors[key(p)] = `Debe cerrar a más tardar el ${formatPeriodDate(academicYear.endDate)}, cuando termina el año escolar`
            else complete.push(p as Dated<T>)
        }
    }
    const sorted = [...complete].sort((a, b) => day(a.startDate).localeCompare(day(b.startDate)))
    for (let i = 1; i < sorted.length; i++) {
        const prev = sorted[i - 1]!
        const cur = sorted[i]!
        if (day(cur.startDate) <= day(prev.endDate)) {
            errors[key(cur)] ??= `Se cruza con ${prev.name}`
            errors[key(prev)] ??= `Se cruza con ${cur.name}`
        }
    }
    return errors
}
