import type { GradebookCellEntry, GradebookColumn, GradebookStudent } from "@/types/gradebook"

/**
 * Cálculo puro de la planilla de calificaciones (sin React). Vive aparte para poder probarlo.
 *
 * Reglas vigentes:
 *  - Una nota "válida" es numérica, no vacía y no excusada.
 *  - Un instrumento (subgrupo) sin peso no aporta hasta que se le defina uno.
 *  - Una actividad directa sin peso (ni propio ni heredable del eje) no se calcula.
 *  - Toda actividad debe tener peso (el backend lo garantiza). Una actividad sin peso no se inventa: se ignora.
 *  - No se redondea en pasos intermedios: los aportes conservan toda su precisión y solo la nota definitiva
 *    se redondea, una única vez, a los decimales de la escala.
 *  - La definitiva es el promedio ponderado de lo ya calificado, igual que en el servidor (`GradebookCalculator`):
 *    lo que falta o está excusado no cuenta como cero.
 */

export interface DisplayCol {
    id: string
    name: string
    index: number
    type: "Leaf" | "EmptyGroup" | "ComponentSummary" | "SubgroupSummary"
    rootGroupId: string
    rootGroupName: string
    subgroupId?: string | null
    subgroupName?: string | null
    localWeightPercentage: number
    globalWeightPercentage?: number
    dueDate?: string | null
    description?: string | null
    colorHex?: string
    parentColorHex?: string
    /** Color del eje, también para las actividades que cuelgan de un instrumento */
    rootColorHex?: string
    originalCol?: GradebookColumn
    widthPercent?: number
}

export interface SubgroupTreeItem {
    subgroup: GradebookColumn
    leaves: DisplayCol[]
    summaryCol: DisplayCol
    colSpan: number
}

export interface RootGroupTreeItem {
    rootGroup: GradebookColumn
    subgroups: SubgroupTreeItem[]
    directLeaves: DisplayCol[]
    allLeaves: DisplayCol[]
    summaryCol: DisplayCol
    totalSpan: number
}

/** Busca la nota de una actividad para un estudiante (acepta ids alternos de columna y de estudiante). */
export function findGradeEntry(
    grades: Map<string, GradebookCellEntry>,
    col: DisplayCol,
    student: Pick<GradebookStudent, "id" | "studentId">
): GradebookCellEntry | undefined {
    return (
        grades.get(`${col.id}_${student.id}`) ||
        (col.originalCol?.id ? grades.get(`${col.originalCol.id}_${student.id}`) : undefined) ||
        (student.studentId ? grades.get(`${col.id}_${student.studentId}`) : undefined)
    )
}

/** Devuelve el puntaje si la nota cuenta para el cálculo; si no, null. */
export function validScore(entry: GradebookCellEntry | undefined): number | null {
    if (!entry || entry.isExcused) return null
    if (entry.score === null || entry.score === undefined || isNaN(Number(entry.score))) return null
    return Number(entry.score)
}

/** Aportes de un estudiante: `summary_<idNodo>_<idEstudiante>` → puntos aportados (o null si no hay notas/peso). */
export function computeStudentSummaries(
    student: Pick<GradebookStudent, "id" | "studentId">,
    studentGrades: Map<string, GradebookCellEntry>,
    rootGroupTree: RootGroupTreeItem[]
): Map<string, number | null> {
    const map = new Map<string, number | null>()

    for (const { rootGroup, subgroups, directLeaves, allLeaves } of rootGroupTree) {
        // Sin peso definido no se inventa uno: el aporte de ese eje queda sin calcular
        const groupWeight: number | null =
            rootGroup.globalWeightPercentage ?? rootGroup.localWeightPercentage ?? rootGroup.weightPercentage ?? null
        const groupHasWeight = groupWeight !== null && groupWeight > 0

        const directWeight = (col: DisplayCol): number | null => {
            if (col.globalWeightPercentage !== undefined && col.globalWeightPercentage !== null) {
                return col.globalWeightPercentage > 0 ? col.globalWeightPercentage : null
            }
            return groupHasWeight && col.localWeightPercentage > 0 ? col.localWeightPercentage * (groupWeight! / 100) : null
        }

        if (subgroups.length > 0) {
            let totalRootContribution = 0
            let hasAnyGrade = false

            for (const sgItem of subgroups) {
                const sgWeight = sgItem.subgroup.localWeightPercentage ?? sgItem.subgroup.weightPercentage ?? 0
                if (!((sgItem.subgroup.globalWeightPercentage ?? sgWeight) > 0)) {
                    map.set(`summary_${sgItem.subgroup.id}_${student.id}`, null)
                    continue
                }
                let weightedSum = 0
                let totalWeight = 0

                for (const col of sgItem.leaves) {
                    if (col.type !== "Leaf") continue
                    const score = validScore(findGradeEntry(studentGrades, col, student))
                    if (score === null) continue
                    const leafWeight = col.localWeightPercentage
                    if (!(leafWeight > 0)) continue
                    weightedSum += score * leafWeight
                    totalWeight += leafWeight
                }

                if (totalWeight > 0) {
                    const effectiveWeight = sgItem.subgroup.globalWeightPercentage ?? sgWeight
                    const contribution = (weightedSum / totalWeight) * (effectiveWeight / 100)
                    totalRootContribution += contribution
                    hasAnyGrade = true
                    map.set(`summary_${sgItem.subgroup.id}_${student.id}`, contribution)
                } else {
                    map.set(`summary_${sgItem.subgroup.id}_${student.id}`, null)
                }
            }

            // Actividades directas al lado de los instrumentos
            for (const col of directLeaves) {
                if (col.type !== "Leaf") continue
                const score = validScore(findGradeEntry(studentGrades, col, student))
                if (score === null) continue
                const weight = directWeight(col)
                if (weight === null) continue
                totalRootContribution += score * (weight / 100)
                hasAnyGrade = true
            }

            map.set(`summary_${rootGroup.id}_${student.id}`, hasAnyGrade ? totalRootContribution : null)
        } else {
            // Eje sin instrumentos: todas las actividades son directas
            let total = 0
            let hasAnyGrade = false

            for (const col of allLeaves) {
                if (col.type !== "Leaf") continue
                const score = validScore(findGradeEntry(studentGrades, col, student))
                if (score === null) continue
                const weight = directWeight(col)
                if (weight === null) continue
                total += score * (weight / 100)
                hasAnyGrade = true
            }

            map.set(`summary_${rootGroup.id}_${student.id}`, hasAnyGrade ? total : null)
        }
    }

    return map
}

export interface PeriodGrade {
    grade: number
    /** Qué porcentaje del periodo ya tiene nota (100 cuando no falta nada) */
    gradedPercentage: number
}

/** Peso de una actividad en el periodo; si no llega del servidor, se obtiene de sus grupos. */
const weightInPeriod = (col: DisplayCol, groups: GradebookColumn[]): number =>
    col.globalWeightPercentage ??
    groups.reduce((weight, group) => (weight * (group.localWeightPercentage ?? group.weightPercentage ?? 0)) / 100, col.localWeightPercentage)

/** Como el servidor: la mitad exacta sube (3.05 → 3.1), sin el error de los decimales binarios. */
const roundHalfUp = (value: number, decimals: number): number => Math.round(Number((value * 10 ** decimals).toFixed(6))) / 10 ** decimals

/** Nota definitiva: promedio ponderado de las actividades con nota; null si ninguna la tiene. */
export function computePeriodGrade(
    student: Pick<GradebookStudent, "id" | "studentId">,
    grades: Map<string, GradebookCellEntry>,
    rootGroupTree: RootGroupTreeItem[],
    decimals: number
): PeriodGrade | null {
    let points = 0
    let graded = 0
    const add = (col: DisplayCol, groups: GradebookColumn[]) => {
        const score = col.type === "Leaf" ? validScore(findGradeEntry(grades, col, student)) : null
        if (score === null) return
        const weight = weightInPeriod(col, groups)
        points += score * weight
        graded += weight
    }
    for (const { rootGroup, subgroups, directLeaves } of rootGroupTree) {
        for (const { subgroup, leaves } of subgroups) leaves.forEach((col) => add(col, [subgroup, rootGroup]))
        directLeaves.forEach((col) => add(col, [rootGroup]))
    }
    return graded > 0 ? { grade: roundHalfUp(points / graded, decimals), gradedPercentage: Number(graded.toFixed(1)) } : null
}

/** Muestra un peso sin decimales infinitos (33.333… → 33.3%, 25 → 25%) */
export const formatPercent = (n: number) => `${Number(n.toFixed(1))}%`

/**
 * Promedio de cada columna para el pie de tabla.
 *  - Columnas de aporte (eje/instrumento): promedio de los aportes ya calculados de los estudiantes que tienen uno.
 *  - Actividades: promedio de las notas válidas (se ignoran vacías y excusadas).
 *  - Grupos vacíos no tienen promedio. Una columna sin datos queda en null.
 * Redondea una sola vez, al final, a los decimales de la escala.
 */
export function computeColumnAverages(
    displayColumns: DisplayCol[],
    students: Pick<GradebookStudent, "id" | "studentId">[],
    grades: Map<string, GradebookCellEntry>,
    summaries: Map<string, number | null>,
    decimals: number
): Map<string, number | null> {
    const averages = new Map<string, number | null>()

    for (const col of displayColumns) {
        if (col.type === "EmptyGroup") continue

        const isSummary = col.type === "ComponentSummary" || col.type === "SubgroupSummary"
        let sum = 0
        let count = 0

        for (const student of students) {
            const value = isSummary
                ? summaries.get(`${col.id}_${student.id}`)
                : validScore(findGradeEntry(grades, col, student))
            if (value !== null && value !== undefined) {
                sum += value
                count++
            }
        }

        averages.set(col.id, count > 0 ? Number((sum / count).toFixed(decimals)) : null)
    }

    return averages
}
