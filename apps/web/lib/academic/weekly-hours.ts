import type { AreaItem } from "@/types/curriculum"

export interface HoursRow {
    key: string
    name: string
    /** La asignatura de cada grado. Una asignatura sin grado es la misma en todos. */
    subjectByGrade: Record<string, string>
}

export interface HoursArea {
    id: string
    name: string
    rows: HoursRow[]
}

/** Horas por asignatura. Vacío es «todavía no se sabe». */
export type Hours = Record<string, number | null>

export const MAX_WEEKLY_HOURS = 40

/** Una fila por asignatura con sus grados, agrupadas por área. */
export function hoursTable(areas: AreaItem[], gradeIds: string[]): HoursArea[] {
    return areas
        .map((area) => {
            const rows = new Map<string, HoursRow>()
            for (const s of area.subjects ?? []) {
                const key = s.name.trim().toLocaleLowerCase("es")
                const row = rows.get(key) ?? { key: `${area.id}:${key}`, name: s.name, subjectByGrade: {} }
                for (const grade of s.academicGradeId ? [s.academicGradeId] : gradeIds) {
                    if (gradeIds.includes(grade)) row.subjectByGrade[grade] ??= s.id
                }
                rows.set(key, row)
            }
            return { id: area.id, name: area.name, rows: [...rows.values()].filter((r) => Object.keys(r.subjectByGrade).length > 0) }
        })
        .filter((area) => area.rows.length > 0)
}

export const savedHours = (areas: AreaItem[]): Hours =>
    Object.fromEntries(areas.flatMap((a) => (a.subjects ?? []).map((s) => [s.id, s.weeklyHours ?? null])))

export const gradeTotal = (table: HoursArea[], hours: Hours, gradeId: string) =>
    table.flatMap((a) => a.rows).reduce((sum, r) => sum + (hours[r.subjectByGrade[gradeId] ?? ""] ?? 0), 0)

/** Las horas de una fila si son iguales en todos sus grados; si no, `null`. */
export function sharedHours(row: HoursRow, hours: Hours): number | null {
    const values = new Set(Object.values(row.subjectByGrade).map((id) => hours[id] ?? null))
    return values.size === 1 ? [...values][0]! : null
}

export const hoursChanges = (saved: Hours, current: Hours) =>
    Object.entries(current)
        .filter(([id, value]) => value !== (saved[id] ?? null))
        .map(([subjectId, weeklyHours]) => ({ subjectId, weeklyHours }))

/** Lo que se escribió, como horas enteras entre 0 y 40. */
export function parseHours(text: string): number | null {
    const digits = text.replace(/\D/g, "")
    return digits === "" ? null : Math.min(MAX_WEEKLY_HOURS, Number(digits))
}
