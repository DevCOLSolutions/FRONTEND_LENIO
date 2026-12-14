import type { SectionNode, TemplateNode } from "@/types/builderTemplate/template-node"
import type { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import {
    FLOW_COLUMNS,
    isLeaf,
    isRow,
    newCell,
    newRow,
    normalizeFlow,
    rowWithLeaf,
    type Leaf,
} from "./flow-tree"

interface Placed {
    leaf: Leaf
    row: number
    col: number
    rowSpan: number
    colSpan: number
}

/** Baja a lista todos los bloques del formato de cuadrícula, con su posición absoluta en la hoja. */
function flatten(section: SectionNode, baseRow: number, baseCol: number, scale: number, out: Placed[]) {
    for (const child of section.children) {
        const p = child.placement
        const row = baseRow + ((p?.row || 1) - 1)
        const col = baseCol + ((p?.column || 1) - 1) * scale
        const span = (p?.colSpan || FLOW_COLUMNS) * scale
        if (child.type === "section") {
            flatten(child, row, col, span / (child.props.columns ?? FLOW_COLUMNS), out)
        } else {
            const start = Math.min(FLOW_COLUMNS, Math.max(1, Math.round(col)))
            const width = Math.max(1, Math.min(FLOW_COLUMNS - start + 1, Math.round(span)))
            out.push({ leaf: child, row, col: start, rowSpan: p?.rowSpan || 1, colSpan: width })
        }
    }
}

const overlaps = (a: Placed, b: Placed) => a.col < b.col + b.colSpan && b.col < a.col + a.colSpan

/** Convierte los bloques de un grupo (los que comparten franja vertical) en una fila con columnas. */
function groupToRows(group: Placed[]): SectionNode[] {
    const byColumn = new Map<string, Placed[]>()
    for (const item of group) {
        const key = `${item.col}-${item.colSpan}`
        byColumn.set(key, [...(byColumn.get(key) ?? []), item])
    }
    const columns = [...byColumn.values()]
    // Columnas que se cruzan parcialmente no se pueden expresar como celdas: cada bloque pasa a su propia fila.
    const crossed = columns.some((a, i) => columns.some((b, j) => i < j && overlaps(a[0]!, b[0]!)))
    if (crossed) {
        return [...group].sort((a, b) => a.row - b.row || a.col - b.col).map((item) => rowWithLeaf(item.leaf))
    }
    const cells = columns
        .sort((a, b) => a[0]!.col - b[0]!.col)
        .map((items) => newCell(items.sort((a, b) => a.row - b.row).map((i) => i.leaf), items[0]!.colSpan))
    return [newRow(cells)]
}

/** Agrupa los bloques en franjas: los que se solapan en vertical comparten fila. */
export function gridToFlowRows(root: SectionNode): SectionNode[] {
    const placed: Placed[] = []
    flatten(root, 1, 1, FLOW_COLUMNS / (root.props.columns ?? FLOW_COLUMNS), placed)
    placed.sort((a, b) => a.row - b.row || a.col - b.col)

    const groups: Placed[][] = []
    let bottom = 0
    for (const item of placed) {
        const current = groups[groups.length - 1]
        if (current && item.row < bottom) {
            current.push(item)
            bottom = Math.max(bottom, item.row + item.rowSpan)
        } else {
            groups.push([item])
            bottom = item.row + item.rowSpan
        }
    }
    return groups.flatMap(groupToRows)
}

/** ¿Ya es un documento de flujo (filas > celdas > bloques)? */
function isFlowRoot(root: TemplateNode) {
    return root.type === "section" && root.children.every((c) => isRow(c))
}

/** Devuelve la raíz en formato de flujo; si el formato ya lo es, no cambia nada. Es seguro llamarla varias veces. */
export function ensureFlowRoot(root: TemplateNode, canvas?: TemplateCanvas): SectionNode {
    if (root.type !== "section") return normalizeFlow(rowWithLeaf(root))
    if (canvas?.layout === "flow" || isFlowRoot(root)) return normalizeFlow(root)
    return normalizeFlow({ ...root, children: gridToFlowRows(root) })
}

/** Filas de flujo para un bloque suelto o un subárbol (por ejemplo, una sección de la biblioteca). */
export function subtreeToRows(node: TemplateNode): SectionNode[] {
    if (isLeaf(node)) return [rowWithLeaf(node)]
    if (isRow(node)) return [node]
    // Un documento completo guardado como plantilla ya trae sus filas: se insertan tal cual.
    if (isFlowRoot(node)) return (node as SectionNode).children as SectionNode[]
    const wrapper = createNode("section", { children: [node] })
    return gridToFlowRows(wrapper)
}
