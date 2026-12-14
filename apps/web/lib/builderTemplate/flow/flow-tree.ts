import { nanoid } from "nanoid"
import type { SectionNode, TemplateNode } from "@/types/builderTemplate/template-node"
import { toTextNode } from "./flow-text"
import { createNode } from "@/lib/builderTemplate/template-node-factory"

/**
 * Documento de flujo: la raíz es una pila de FILAS; cada fila reparte 12 columnas entre sus CELDAS
 * y cada celda apila bloques. El alto lo da el contenido, así que nada se superpone.
 */
export const FLOW_COLUMNS = 12
export const MAX_CELLS_PER_ROW = 6

export type Leaf = Exclude<TemplateNode, SectionNode>

export type DropEdge = "above" | "below" | "left" | "right"
/** `afterRow`: como una fila nueva justo debajo de la fila que contiene al bloque (para agregar con un clic). */
export type DropTarget = { kind: "end" } | { kind: "afterRow"; leafId: string } | { kind: "leaf"; leafId: string; edge: DropEdge }

export const isRow = (node: TemplateNode): node is SectionNode => node.type === "section" && node.props.layout === "row"
export const isCell = (node: TemplateNode): node is SectionNode => node.type === "section" && node.props.layout === "cell"
export const isLeaf = (node: TemplateNode): node is Leaf => node.type !== "section"

export function newCell(children: TemplateNode[], colSpan = FLOW_COLUMNS): SectionNode {
    return createNode("section", { props: { layout: "cell" }, placement: { colSpan, row: 1, column: 1, rowSpan: 1 }, children })
}

export function newRow(cells: SectionNode[]): SectionNode {
    return createNode("section", { props: { layout: "row" }, placement: { colSpan: FLOW_COLUMNS, row: 1, column: 1, rowSpan: 1 }, children: cells })
}

export const rowWithLeaf = (leaf: TemplateNode) => newRow([newCell([leaf])])

export const rowsOf = (root: TemplateNode): SectionNode[] =>
    root.type === "section" ? root.children.filter(isRow) : []

export const cellsOf = (row: SectionNode): SectionNode[] => row.children.filter(isCell)

// ---------------------------------------------------------------------------
// Ubicación
// ---------------------------------------------------------------------------

export interface LeafLocation {
    row: SectionNode
    cell: SectionNode
    rowIndex: number
    cellIndex: number
    leafIndex: number
}

export function locateLeaf(root: TemplateNode, leafId: string): LeafLocation | null {
    const rows = rowsOf(root)
    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
        const row = rows[rowIndex]!
        const cells = cellsOf(row)
        for (let cellIndex = 0; cellIndex < cells.length; cellIndex++) {
            const cell = cells[cellIndex]!
            const leafIndex = cell.children.findIndex((c) => c.id === leafId)
            if (leafIndex >= 0) return { row, cell, rowIndex, cellIndex, leafIndex }
        }
    }
    return null
}

// ---------------------------------------------------------------------------
// Normalización: sin celdas ni filas vacías y con anchos que caben en 12 columnas
// ---------------------------------------------------------------------------

function fitSpans(spans: number[]): number[] {
    const total = spans.reduce((a, b) => a + b, 0)
    if (total <= FLOW_COLUMNS) return spans
    const scaled = spans.map((s) => Math.max(1, Math.floor((s * FLOW_COLUMNS) / total)))
    let diff = FLOW_COLUMNS - scaled.reduce((a, b) => a + b, 0)
    for (let i = scaled.length - 1; diff > 0 && i >= 0; i = i === 0 ? scaled.length - 1 : i - 1) {
        scaled[i]! += 1
        diff -= 1
    }
    return scaled
}

export function normalizeFlow(root: TemplateNode): SectionNode {
    if (root.type !== "section") return rowsToRoot(createNode("section"), [rowWithLeaf(root)])
    const rows: SectionNode[] = []
    for (const child of root.children) {
        if (isRow(child)) {
            const cells = cellsOf(child)
                .map((cell) => ({ ...cell, children: cell.children.map(toTextNode) }))
                .filter((cell) => cell.children.length > 0)
            if (cells.length === 0) continue
            const spans = fitSpans(cells.map((c) => c.placement.colSpan || FLOW_COLUMNS))
            rows.push({
                ...child,
                children: cells.map((cell, i) => ({ ...cell, placement: { ...cell.placement, colSpan: spans[i]! } })),
            })
        } else if (isLeaf(child)) {
            rows.push(rowWithLeaf(toTextNode(child)))
        }
    }
    return { ...root, children: rows }
}

function rowsToRoot(root: SectionNode, rows: SectionNode[]): SectionNode {
    return { ...root, children: rows }
}

// ---------------------------------------------------------------------------
// Operaciones
// ---------------------------------------------------------------------------

function removeRaw(node: TemplateNode, id: string): TemplateNode {
    if (node.type !== "section") return node
    return { ...node, children: node.children.filter((c) => c.id !== id).map((c) => removeRaw(c, id)) }
}

/** Las filas que perdieron una columna reparten entre las que quedan el espacio que se liberó. */
function reclaimSpace(previous: SectionNode, current: SectionNode): SectionNode {
    const before = new Map(rowsOf(previous).map((row) => [row.id, cellsOf(row).length]))
    return {
        ...current,
        children: current.children.map((child) => {
            if (!isRow(child)) return child
            const cells = cellsOf(child)
            if (cells.length === 0 || cells.length >= (before.get(child.id) ?? 0)) return child
            const total = cells.reduce((sum, c) => sum + c.placement.colSpan, 0)
            if (total >= FLOW_COLUMNS) return child
            const spans = cells.map((c) => Math.max(1, Math.floor((c.placement.colSpan * FLOW_COLUMNS) / total)))
            spans[spans.length - 1]! += FLOW_COLUMNS - spans.reduce((sum, s) => sum + s, 0)
            return { ...child, children: cells.map((c, i) => ({ ...c, placement: { ...c.placement, colSpan: spans[i]! } })) }
        }),
    }
}

export function removeNode(root: TemplateNode, id: string): SectionNode {
    const next = normalizeFlow(removeRaw(root, id))
    return root.type === "section" ? reclaimSpace(root, next) : next
}

function mapRow(root: SectionNode, rowId: string, fn: (row: SectionNode) => SectionNode): SectionNode {
    return { ...root, children: root.children.map((c) => (c.id === rowId ? fn(c as SectionNode) : c)) }
}

/** Inserta un bloque según el destino: al final, o junto a otro bloque (arriba, abajo, izquierda o derecha). */
/** `span`: ancho que el bloque ya tenía (al moverlo); se respeta mientras quepa en el destino. */
export function insertLeaf(root: SectionNode, leaf: TemplateNode, target: DropTarget, span?: number): SectionNode {
    const ownRow = () => newRow([newCell([leaf], span ?? FLOW_COLUMNS)])
    if (target.kind === "end") return normalizeFlow({ ...root, children: [...root.children, ownRow()] })
    if (target.kind === "afterRow") {
        const at = locateLeaf(root, target.leafId)
        const children = [...root.children]
        children.splice(at ? at.rowIndex + 1 : children.length, 0, ownRow())
        return normalizeFlow({ ...root, children })
    }

    const location = locateLeaf(root, target.leafId)
    if (!location) return normalizeFlow({ ...root, children: [...root.children, ownRow()] })
    const { row, cell, rowIndex, cellIndex, leafIndex } = location
    const cells = cellsOf(row)
    const { edge } = target

    const sideways = (edge === "left" || edge === "right") && cells.length < MAX_CELLS_PER_ROW
    if (sideways) {
        const targetSpan = cell.placement.colSpan || FLOW_COLUMNS
        let nextCells: SectionNode[]
        const fresh = newCell([leaf], 1)
        const at = edge === "left" ? cellIndex : cellIndex + 1
        const free = FLOW_COLUMNS - cells.reduce((sum, c) => sum + c.placement.colSpan, 0)
        if (free > 0) {
            // Hay espacio libre en la fila: el bloque nuevo lo ocupa sin encoger a los demás.
            fresh.placement = { ...fresh.placement, colSpan: span ? Math.min(span, free) : free }
            nextCells = [...cells]
            nextCells.splice(at, 0, fresh)
        } else if (targetSpan >= 2) {
            const newSpan = span ? Math.min(span, targetSpan - 1) : Math.floor(targetSpan / 2)
            fresh.placement = { ...fresh.placement, colSpan: newSpan }
            nextCells = cells.map((c) => (c.id === cell.id ? { ...c, placement: { ...c.placement, colSpan: targetSpan - newSpan } } : c))
            nextCells.splice(at, 0, fresh)
        } else {
            nextCells = [...cells]
            nextCells.splice(at, 0, fresh)
            const even = Math.floor(FLOW_COLUMNS / nextCells.length)
            nextCells = nextCells.map((c, i) => ({
                ...c,
                placement: { ...c.placement, colSpan: i === nextCells.length - 1 ? FLOW_COLUMNS - even * (nextCells.length - 1) : even },
            }))
        }
        return normalizeFlow(mapRow(root, row.id, (r) => ({ ...r, children: nextCells })))
    }

    const wantsAbove = edge === "above" || edge === "left"
    if (cells.length === 1) {
        const children = [...root.children]
        children.splice(wantsAbove ? rowIndex : rowIndex + 1, 0, ownRow())
        return normalizeFlow({ ...root, children })
    }
    const nextCells = cells.map((c) => {
        if (c.id !== cell.id) return c
        const children = [...c.children]
        children.splice(wantsAbove ? leafIndex : leafIndex + 1, 0, leaf)
        return { ...c, children }
    })
    return normalizeFlow(mapRow(root, row.id, (r) => ({ ...r, children: nextCells })))
}

export function moveLeaf(root: SectionNode, leafId: string, target: DropTarget): SectionNode {
    if (target.kind !== "end" && target.leafId === leafId) return root
    const location = locateLeaf(root, leafId)
    if (!location) return root
    const leaf = location.cell.children[location.leafIndex]!
    const without = reclaimSpace(root, normalizeFlow(removeRaw(root, leafId)))
    return insertLeaf(without, leaf, target, location.cell.placement.colSpan)
}

/** Inserta filas completas (por ejemplo, un bloque de la biblioteca) después del bloque de destino, o al final. */
export function insertRows(root: SectionNode, rows: SectionNode[], target: DropTarget): SectionNode {
    if (rows.length === 0) return root
    let index = root.children.length
    if (target.kind !== "end") {
        const location = locateLeaf(root, target.leafId)
        if (location) index = target.kind === "leaf" && (target.edge === "above" || target.edge === "left") ? location.rowIndex : location.rowIndex + 1
    }
    const children = [...root.children]
    children.splice(index, 0, ...rows)
    return normalizeFlow({ ...root, children })
}

/**
 * Mueve el borde derecho de una columna. Si queda espacio libre en la fila, o es la última columna, solo cambia ella;
 * si la fila está llena, la columna de su derecha cede o recibe el espacio.
 */
export function setCellSpan(root: SectionNode, cellId: string, span: number): SectionNode {
    for (const row of rowsOf(root)) {
        const cells = cellsOf(row)
        const index = cells.findIndex((c) => c.id === cellId)
        if (index < 0) continue
        const cell = cells[index]!
        const neighbor = cells[index + 1]
        const free = FLOW_COLUMNS - cells.reduce((sum, c) => sum + c.placement.colSpan, 0)
        const current = cell.placement.colSpan
        const wanted = Math.round(span)

        if (!neighbor || free > 0) {
            const next = Math.min(current + free, Math.max(1, wanted))
            return mapRow(root, row.id, (r) => ({
                ...r,
                children: r.children.map((c) => (c.id === cell.id ? { ...c, placement: { ...c.placement, colSpan: next } } : c)),
            }))
        }

        const pool = current + neighbor.placement.colSpan
        const next = Math.min(pool - 1, Math.max(1, wanted))
        return mapRow(root, row.id, (r) => ({
            ...r,
            children: r.children.map((c) => {
                if (c.id === cell.id) return { ...c, placement: { ...c.placement, colSpan: next } }
                if (c.id === neighbor.id) return { ...c, placement: { ...c.placement, colSpan: pool - next } }
                return c
            }),
        }))
    }
    return root
}

export const newId = () => nanoid()
