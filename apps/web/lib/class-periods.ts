/** Mínimo de un periodo en edición: el peso llega como número (NaN si el campo está vacío o no es un número). */
export interface PeriodEdit {
    id: string
    name: string
    weightPercentage: number
}

export interface PeriodEditErrors {
    /** Error de cada periodo (por id): nombre vacío o repetido, o peso fuera de 0 a 100. */
    byPeriod: Record<string, string>
    /** Suma de los pesos que sí son números válidos. */
    total: number
    /** Mensaje cuando la suma no es 100 %; undefined si cuadra. */
    totalError?: string
}

const TOLERANCE = 0.01

/** Cómo se muestra un porcentaje: sin ceros de más ("33,33", "25"). */
export function formatWeight(value: number): string {
    return (Math.round(value * 100) / 100).toLocaleString("es-CO", { maximumFractionDigits: 2 })
}

/** Convierte lo que la persona escribe ("33,3" o "33.3") en número; NaN si está vacío o no es un número. */
export function parseWeight(text: string): number {
    const clean = text.trim().replace(",", ".")
    return clean === "" ? Number.NaN : Number(clean)
}

/** Valida nombre y peso de los periodos de una clase: el nombre no se repite y los pesos suman 100 %. */
export function validatePeriodEdits(periods: PeriodEdit[]): PeriodEditErrors {
    const byPeriod: Record<string, string> = {}
    const seen = new Map<string, string>()
    let total = 0

    for (const p of periods) {
        const name = p.name.trim()
        if (name === "") byPeriod[p.id] = "Escribe un nombre para el periodo"
        else {
            const key = name.toLowerCase()
            const other = seen.get(key)
            if (other) {
                byPeriod[p.id] = "Ya hay otro periodo con ese nombre"
                byPeriod[other] ??= "Ya hay otro periodo con ese nombre"
            } else seen.set(key, p.id)
        }

        if (!Number.isFinite(p.weightPercentage) || p.weightPercentage < 0 || p.weightPercentage > 100) {
            byPeriod[p.id] ??= "El peso debe ser un número entre 0 y 100"
        } else total += p.weightPercentage
    }

    const totalError = Math.abs(total - 100) < TOLERANCE ? undefined : `Los pesos suman ${formatWeight(total)} %: deben sumar 100 %`
    return { byPeriod, total, totalError }
}
