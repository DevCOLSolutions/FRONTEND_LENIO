import type { SectionNode, TemplateNode } from "@/types/builderTemplate/template-node"
import { cellsOf } from "./flow/flow-tree"

/** Bloques que se numeran solos, en el orden en que aparecen en el documento. */
const NUMBERED_TYPES = new Set<TemplateNode["type"]>(["choice", "trueFalse", "cloze"])

export const isNumberable = (node: TemplateNode) => NUMBERED_TYPES.has(node.type)

/** Número de cada pregunta (1, 2, 3…) por id de bloque; las que tienen la numeración apagada no cuentan. */
export function computeQuestionNumbers(rows: SectionNode[]): Record<string, number> {
    const numbers: Record<string, number> = {}
    let next = 1
    for (const row of rows) {
        for (const cell of cellsOf(row)) {
            for (const leaf of cell.children) {
                if (!isNumberable(leaf)) continue
                if ((leaf.props as { numerar?: boolean }).numerar === false) continue
                numbers[leaf.id] = next++
            }
        }
    }
    return numbers
}
