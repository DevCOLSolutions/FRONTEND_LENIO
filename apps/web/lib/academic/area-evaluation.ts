import type { AreaCriterion } from "@/types/area-evaluation"

/** Una fila mientras se edita: el porcentaje es texto para poder borrarlo y escribir decimales. */
export interface DraftWeight {
    key: string
    name: string
    weight: string
}

export interface DraftCriterion extends DraftWeight {
    instruments: DraftWeight[]
}

const HUNDREDTHS = 10000
let nextKey = 0

export function newRow(name = "", weight = ""): DraftWeight {
    return { key: `row-${++nextKey}`, name, weight }
}

export function newCriterion(name = "", weight = ""): DraftCriterion {
    return { ...newRow(name, weight), instruments: [] }
}

/** Lo que el área ya decidió o, si no ha decidido, un punto de partida que se puede cambiar. */
export function toDraft(criteria: AreaCriterion[]): DraftCriterion[] {
    if (criteria.length === 0) return [newCriterion("Saber", "40"), newCriterion("Hacer", "40"), newCriterion("Ser", "20")]
    return criteria.map((c) => ({
        ...newRow(c.name, String(c.weight)),
        instruments: c.instruments.map((i) => newRow(i.name, String(i.weight))),
    }))
}

/** Porcentaje en centésimas (12,5 → 1250), o `null` si no es un número con dos decimales como máximo. */
function toHundredths(weight: string): number | null {
    const text = weight.trim().replace(",", ".")
    return /^\d{1,3}(\.\d{1,2})?$/.test(text) ? Math.round(Number(text) * 100) : null
}

export function total(rows: DraftWeight[]): number {
    return rows.reduce((sum, r) => sum + (toHundredths(r.weight) ?? 0), 0) / 100
}

/** Reparte el 100 % por igual; lo que sobra va a las primeras filas. */
export function splitEvenly<T extends DraftWeight>(rows: T[]): T[] {
    const share = Math.floor(HUNDREDTHS / rows.length / 100) * 100
    const extra = (HUNDREDTHS - share * rows.length) / 100
    return rows.map((r, i) => ({ ...r, weight: String(share / 100 + (i < extra ? 1 : 0)) }))
}

function rowsIssue(rows: DraftWeight[], where: string): string | null {
    if (rows.some((r) => !r.name.trim())) return `Escribe el nombre que falta en ${where}.`
    if (new Set(rows.map((r) => r.name.trim().toLocaleUpperCase("es"))).size < rows.length) return `Hay un nombre repetido en ${where}.`
    if (rows.some((r) => !toHundredths(r.weight))) return `Escribe un porcentaje mayor que cero para cada fila de ${where}.`
    if (total(rows) !== 100) return `Los porcentajes de ${where} suman ${formatPercent(total(rows))}. Deben sumar 100 %.`
    return null
}

/** Lo primero que falta para poder guardar, o `null` si está lista. */
export function draftIssue(criteria: DraftCriterion[]): string | null {
    if (criteria.length === 0) return "Agrega al menos un eje."
    const issue = rowsIssue(criteria, "los ejes")
    if (issue) return issue
    for (const c of criteria) {
        const inner = c.instruments.length > 0 ? rowsIssue(c.instruments, `«${c.name.trim()}»`) : null
        if (inner) return inner
    }
    return null
}

export function toCriteria(criteria: DraftCriterion[]): AreaCriterion[] {
    const row = (r: DraftWeight) => ({ name: r.name.trim(), weight: (toHundredths(r.weight) ?? 0) / 100 })
    return criteria.map((c) => ({ ...row(c), instruments: c.instruments.map(row) }))
}

export function formatPercent(value: number): string {
    return `${value.toLocaleString("es-CO", { maximumFractionDigits: 2 })} %`
}

/** «Saber 40 % · Hacer 60 %» */
export function summary(criteria: AreaCriterion[]): string {
    return criteria.map((c) => `${c.name} ${formatPercent(c.weight)}`).join(" · ")
}

/** Qué pasó con las clases al guardar. */
export function appliedText({ updated, kept }: { updated: number; kept: number }): string {
    const parts: string[] = []
    if (updated > 0) parts.push(updated === 1 ? "La aplicamos a 1 clase." : `La aplicamos a ${updated} clases.`)
    if (kept > 0)
        parts.push(
            kept === 1
                ? "En 1 clase no cambiamos los periodos que ya tienen actividades o que armó su docente."
                : `En ${kept} clases no cambiamos los periodos que ya tienen actividades o que armó su docente.`
        )
    return parts.join(" ") || "Las clases de esta área empezarán con ella."
}
