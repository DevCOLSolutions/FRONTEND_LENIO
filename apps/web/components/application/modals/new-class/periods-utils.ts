import type { PeriodDraft } from "./types"

/** Diferencia máxima aceptada al comparar la suma de pesos contra 100 (evita problemas de decimales). */
export const WEIGHT_TOLERANCE = 0.01

/** Convierte el texto del peso a número. Acepta coma o punto. Devuelve null si está vacío o no es un número. */
export function parseWeight(raw: string): number | null {
    const trimmed = raw.trim().replace(",", ".")
    if (trimmed === "") return null
    const value = Number(trimmed)
    return Number.isFinite(value) ? value : null
}

/** Suma de los pesos que son números válidos. */
export function totalWeight(periods: PeriodDraft[]): number {
    return periods.reduce((sum, p) => sum + (parseWeight(p.weightPercentage) ?? 0), 0)
}

/** Redondea a 2 decimales sin arrastrar error de punto flotante. */
export function round2(value: number): number {
    return Math.round((value + Number.EPSILON) * 100) / 100
}

/**
 * Reparte 100% en `count` partes iguales con 2 decimales.
 * La diferencia por redondeo se carga al último periodo para que la suma sea exactamente 100.
 */
export function equalWeights(count: number): number[] {
    if (count <= 0) return []
    const base = Math.floor((100 / count) * 100) / 100
    const weights = Array.from({ length: count }, () => base)
    weights[count - 1] = round2(100 - base * (count - 1))
    return weights
}

export interface PeriodRowErrors {
    name?: string
    weight?: string
    dates?: string
}

export interface PeriodsValidation {
    byPeriod: Record<string, PeriodRowErrors>
    /** Mensaje cuando no hay periodos */
    empty?: string
    /** Mensaje cuando los pesos no suman 100 */
    total?: string
    isValid: boolean
}

export function validatePeriods(periods: PeriodDraft[]): PeriodsValidation {
    const byPeriod: Record<string, PeriodRowErrors> = {}
    let empty: string | undefined
    let total: string | undefined

    if (periods.length === 0) {
        empty = "Agrega al menos un periodo."
        return { byPeriod, empty, isValid: false }
    }

    let hasRowErrors = false
    for (const period of periods) {
        const errors: PeriodRowErrors = {}

        if (!period.name.trim()) errors.name = "Escribe el nombre del periodo."

        const weight = parseWeight(period.weightPercentage)
        if (weight === null) errors.weight = "Indica el porcentaje."
        else if (weight <= 0 || weight > 100) errors.weight = "Debe estar entre 0 y 100."

        if (period.startDate && period.endDate && period.endDate < period.startDate) {
            errors.dates = "La fecha de fin no puede ser anterior a la de inicio."
        }

        if (Object.keys(errors).length > 0) {
            byPeriod[period.id] = errors
            hasRowErrors = true
        }
    }

    const sum = totalWeight(periods)
    if (Math.abs(sum - 100) > WEIGHT_TOLERANCE) {
        total = `Los porcentajes suman ${round2(sum)}%. Deben sumar 100%.`
    }

    return { byPeriod, total, isValid: !hasRowErrors && !total }
}

/** Plantillas de periodos: cada una divide el año en `count` periodos del mismo tipo. */
export interface PeriodTemplate {
    id: "bimestres" | "trimestres" | "semestres"
    label: string
    /** Nombre singular de cada periodo; se numera: "Bimestre 1", "Bimestre 2"… */
    unitName: string
    count: number
}

export const PERIOD_TEMPLATES: PeriodTemplate[] = [
    { id: "bimestres", label: "Bimestres", unitName: "Bimestre", count: 4 },
    { id: "trimestres", label: "Trimestres", unitName: "Trimestre", count: 3 },
    { id: "semestres", label: "Semestres", unitName: "Semestre", count: 2 },
]

const DAY_MS = 86_400_000

function parseIsoDate(value: string): number {
    const [y, m, d] = value.slice(0, 10).split("-").map(Number)
    return Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1)
}

function toIsoDate(time: number): string {
    return new Date(time).toISOString().slice(0, 10)
}

export interface DateRange {
    startDate: string
    endDate: string
}

/**
 * Reparte un año escolar en `count` periodos de duración parecida. Cada periodo empieza el día siguiente al cierre del anterior,
 * así que no se pisan ni dejan días sueltos. Devuelve null si las fechas del año no sirven para repartir.
 */
export function splitSchoolYearRanges(startDate: string | null | undefined, endDate: string | null | undefined, count: number): DateRange[] | null {
    if (!startDate || !endDate || count <= 0) return null
    const start = parseIsoDate(startDate)
    const total = Math.round((parseIsoDate(endDate) - start) / DAY_MS)
    if (!Number.isFinite(total) || total < count) return null
    return Array.from({ length: count }, (_, i) => {
        const startDay = i === 0 ? 0 : Math.floor((i * total) / count) + 1
        const endDay = Math.floor(((i + 1) * total) / count)
        return { startDate: toIsoDate(start + startDay * DAY_MS), endDate: toIsoDate(start + endDay * DAY_MS) }
    })
}

/**
 * Genera los periodos de una plantilla con pesos iguales (sumando 100). Si se conocen las fechas del año escolar,
 * cada periodo recibe fechas aproximadas calculadas a partir de ellas; si no, quedan sin fechas.
 */
export function buildPeriodsFromTemplate(template: PeriodTemplate, makeId: () => string, yearRange?: { startDate?: string | null; endDate?: string | null }): PeriodDraft[] {
    const weights = equalWeights(template.count)
    const ranges = splitSchoolYearRanges(yearRange?.startDate, yearRange?.endDate, template.count)
    return weights.map((weight, index) => ({
        id: makeId(),
        name: `${template.unitName} ${index + 1}`,
        weightPercentage: String(weight),
        startDate: ranges?.[index]?.startDate ?? "",
        endDate: ranges?.[index]?.endDate ?? "",
    }))
}
