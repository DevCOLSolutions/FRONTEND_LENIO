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

/** Un periodo en el formulario: uno que ya existe en la clase (con `id`) o uno nuevo que aún no se guarda. */
export interface PeriodRow {
    /** Clave estable en pantalla: el id del periodo, o `new-N` si es nuevo. */
    key: string
    id?: string
    name: string
    weight: string
    startDate: string
    endDate: string
    /** Periodo cerrado: no se toca. */
    isClosed?: boolean
    /** Se quita al guardar. */
    removed?: boolean
    /** La persona confirmó perder lo que tiene registrado el periodo que quita. */
    confirmDataLoss?: boolean
}

type SourcePeriod = {
    id?: string
    name: string
    periodNumber?: number
    weightPercentage: number
    startDate?: string | null
    endDate?: string | null
    isClosed?: boolean
}

/** Filas iniciales del formulario a partir de los periodos de la clase. */
export function periodRowsFrom(periods: SourcePeriod[]): PeriodRow[] {
    return periods
        .filter((p) => !!p.id)
        .map((p) => ({
            key: p.id as string,
            id: p.id,
            name: p.name,
            weight: String(p.weightPercentage ?? ""),
            startDate: p.startDate?.slice(0, 10) ?? "",
            endDate: p.endDate?.slice(0, 10) ?? "",
            isClosed: p.isClosed,
        }))
}

/** Siguiente clave para un periodo nuevo. */
export function nextNewKey(rows: PeriodRow[]): string {
    const used = rows.map((r) => Number(r.key.replace("new-", ""))).filter((n) => Number.isFinite(n))
    return `new-${(used.length ? Math.max(...used) : 0) + 1}`
}

/** Periodo nuevo al final, con el nombre «Periodo N» según los que quedan. */
export function addPeriodRow(rows: PeriodRow[]): PeriodRow[] {
    const kept = rows.filter((r) => !r.removed).length
    return [...rows, { key: nextNewKey(rows), name: `Periodo ${kept + 1}`, weight: "", startDate: "", endDate: "" }]
}

/**
 * Quita una fila. Un periodo nuevo se descarta sin más; uno que ya existe se marca para quitarlo al guardar
 * (así se puede deshacer). `confirmDataLoss` indica que la persona aceptó perder lo que tiene registrado.
 */
export function removePeriodRow(rows: PeriodRow[], key: string, confirmDataLoss = false): PeriodRow[] {
    const row = rows.find((r) => r.key === key)
    if (!row) return rows
    if (!row.id) return rows.filter((r) => r.key !== key)
    return rows.map((r) => (r.key === key ? { ...r, removed: true, confirmDataLoss } : r))
}

export function restorePeriodRow(rows: PeriodRow[], key: string): PeriodRow[] {
    return rows.map((r) => (r.key === key ? { ...r, removed: false, confirmDataLoss: false } : r))
}

/**
 * Cuerpo de periodos para guardar: solo los que quedan, numerados en orden, y los ids de los que se quitan con
 * datos confirmados. Los cerrados viajan tal como llegaron.
 */
export function buildPeriodsPayload<T extends SourcePeriod>(rows: PeriodRow[], original: T[]) {
    const kept = rows.filter((r) => !r.removed)
    const academicPeriods = kept.map((r, index) => {
        const source = r.id ? original.find((p) => p.id === r.id) : undefined
        if (source && r.isClosed) return { ...source, periodNumber: index + 1 }
        return {
            ...(source ?? {}),
            ...(r.id ? { id: r.id } : {}),
            name: r.name.trim(),
            periodNumber: index + 1,
            weightPercentage: parseWeight(r.weight),
            startDate: r.startDate || null,
            endDate: r.endDate || null,
            isClosed: false,
        }
    })
    const confirmDataLossPeriodIds = rows.filter((r) => r.removed && r.id && r.confirmDataLoss).map((r) => r.id as string)
    return { academicPeriods, confirmDataLossPeriodIds }
}

function countText(n: number, one: string, many: string): string {
    return `${n.toLocaleString("es-CO")} ${n === 1 ? one : many}`
}

/** Qué se pierde y qué se conserva al quitar un periodo con datos, en frases con el conteo. */
export function periodLossSummary(usage: {
    gradesCount: number
    activitiesCount: number
    attendanceRecordsCount: number
    scheduleSlotsCount: number
    consolidatedRecordsCount: number
    cycleExceptionsCount: number
    hasDescriptors: boolean
    assignmentsCount: number
    classPlansCount: number
}): { lost: string[]; kept: string[] } {
    const lost: string[] = []
    if (usage.gradesCount > 0) lost.push(countText(usage.gradesCount, "calificación", "calificaciones"))
    if (usage.activitiesCount > 0) lost.push(countText(usage.activitiesCount, "actividad de la planilla", "actividades de la planilla"))
    if (usage.attendanceRecordsCount > 0) lost.push(countText(usage.attendanceRecordsCount, "registro de asistencia", "registros de asistencia"))
    if (usage.scheduleSlotsCount > 0) lost.push(countText(usage.scheduleSlotsCount, "bloque de horario", "bloques de horario"))
    if (usage.cycleExceptionsCount > 0) lost.push(countText(usage.cycleExceptionsCount, "excepción del ciclo", "excepciones del ciclo"))
    if (usage.consolidatedRecordsCount > 0) lost.push(countText(usage.consolidatedRecordsCount, "consolidado u observación", "consolidados u observaciones"))
    if (usage.hasDescriptors) lost.push("los descriptores del periodo")
    const kept: string[] = []
    if (usage.assignmentsCount > 0) kept.push(countText(usage.assignmentsCount, "tarea", "tareas"))
    if (usage.classPlansCount > 0) kept.push(countText(usage.classPlansCount, "planeación", "planeaciones"))
    return { lost, kept }
}
