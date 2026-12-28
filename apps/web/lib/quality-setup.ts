import type { QualitySetupGroup } from "@/types/quality"

/** Lo que se arma en el asistente. Nada de esto se guarda hasta confirmar. */
export interface DraftProcess {
    id: string
    name: string
    code: string | null
    yearGrouping: QualitySetupGroup["processes"][number]["yearGrouping"]
    included: boolean
}

export interface DraftGroup {
    id: string
    name: string
    code: string | null
    included: boolean
    processes: DraftProcess[]
}

export function draftFromTemplate(template: QualitySetupGroup[]): DraftGroup[] {
    return template.map((group, g) => ({
        id: `t${g}`,
        name: group.name,
        code: group.code,
        included: true,
        processes: group.processes.map((p, i) => ({ ...p, id: `t${g}-${i}`, included: true })),
    }))
}

export const emptyProcess = (id: string): DraftProcess => ({ id, name: "", code: null, yearGrouping: null, included: true })
export const emptyGroup = (id: string): DraftGroup => ({ id, name: "", code: null, included: true, processes: [] })

const isKept = (item: { included: boolean; name: string }) => item.included && item.name.trim() !== ""

/** Solo lo marcado y con nombre. Un macroproceso desmarcado se lleva sus procesos. */
export function confirmedGroups(draft: DraftGroup[]): QualitySetupGroup[] {
    return draft.filter(isKept).map((g) => ({
        name: g.name.trim(),
        code: g.code,
        processes: g.processes.filter(isKept).map((p) => ({ name: p.name.trim(), code: p.code, yearGrouping: p.yearGrouping })),
    }))
}

const firstRepeated = (names: string[]) => {
    const seen = new Set<string>()
    return names.find((name) => {
        const key = name.toLowerCase()
        if (seen.has(key)) return true
        seen.add(key)
        return false
    })
}

/** Lo que impide continuar, dicho para corregirlo. */
export function draftProblem(draft: DraftGroup[]): string | null {
    const nameless = draft.find((g) => g.included && !g.name.trim() && g.processes.some(isKept))
    if (nameless) return "Escribe el nombre del macroproceso que tiene procesos."
    const groups = confirmedGroups(draft)
    const group = firstRepeated(groups.map((g) => g.name))
    if (group) return `Tienes dos macroprocesos con el nombre «${group}».`
    for (const g of groups) {
        const process = firstRepeated(g.processes.map((p) => p.name))
        if (process) return `«${process}» está repetido en «${g.name}».`
    }
    return null
}

export function countProcesses(groups: QualitySetupGroup[]): number {
    return groups.reduce((total, g) => total + g.processes.length, 0)
}
