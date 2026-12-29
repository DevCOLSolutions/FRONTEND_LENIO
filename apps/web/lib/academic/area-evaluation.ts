import { percentagesToBps, type DraftNode } from "@/components/application/classes/details/evaluations/dialogs/grading-structure-wizard/structure-utils"
import { parseWeight } from "@/components/application/modals/new-class/periods-utils"
import { lenioPalette } from "@/lib/palette"
import type { AreaCriterion } from "@/types/area-evaluation"

/** Lo que decidió el área, como lo usa el asistente de estructura de evaluación. */
export function toStructure(criteria: AreaCriterion[]): DraftNode[] {
    return criteria.map((c, i) => ({
        id: `eje-${i}`,
        name: c.name,
        weight: String(c.weight),
        colorHex: c.colorHex ?? undefined,
        children: c.instruments.map((n, j) => ({ id: `eje-${i}-${j}`, name: n.name, weight: String(n.weight), colorHex: c.colorHex ?? undefined, children: [] })),
    }))
}

/** De vuelta: cada nivel suma exactamente 100, como lo pide el servidor. */
export function toCriteria(axes: DraftNode[]): AreaCriterion[] {
    const row = (nodes: DraftNode[]) => {
        const bps = percentagesToBps(nodes.map((n) => parseWeight(n.weight) ?? 0))
        return nodes.map((n, i) => ({ name: n.name.trim(), weight: (bps[i] ?? 0) / 100 }))
    }
    return row(axes).map((axis, i) => ({ ...axis, colorHex: axes[i]!.colorHex ?? null, instruments: row(axes[i]!.children) }))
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

/** Colores que Lenio da a las clases de cada área, en el mismo orden que el servidor (`SchoolClasses`). */
const AREA_COLORS = ["sage", "slate", "clay", "lavender", "ochre", "rose", "forest", "navy", "amber", "sky", "mint", "sand"]

/** El color de un área: el mismo de sus clases. */
export function areaColor(order: number): string | undefined {
    const id = AREA_COLORS[Math.abs(order) % AREA_COLORS.length]
    return lenioPalette.find((c) => c.id === id)?.hex
}
