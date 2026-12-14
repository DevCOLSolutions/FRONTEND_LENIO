import { describe, expect, it } from "vitest"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import type { SectionNode, TemplateNode } from "@/types/builderTemplate/template-node"
import { ensureFlowRoot } from "./flow-migration"
import { cellsOf, insertLeaf, locateLeaf, moveLeaf, removeNode, rowsOf, setCellSpan, type Leaf } from "./flow-tree"

const leaf = (type: "title" | "input" | "text", row: number, column: number, colSpan: number, rowSpan = 2): Leaf =>
    createNode(type, { placement: { row, column, colSpan, rowSpan } }) as Leaf

function gridRoot(children: TemplateNode[]): SectionNode {
    return createNode("section", { children })
}

const ids = (root: SectionNode) => rowsOf(root).map((r) => cellsOf(r).map((c) => c.children.map((l) => l.id)))

describe("migración de cuadrícula a flujo", () => {
    it("pone en filas separadas lo que está en franjas distintas", () => {
        const a = leaf("title", 1, 1, 12)
        const b = leaf("text", 5, 1, 12)
        const root = ensureFlowRoot(gridRoot([a, b]))
        expect(ids(root)).toEqual([[[a.id]], [[b.id]]])
    })

    it("junta en una fila los bloques que comparten franja", () => {
        const a = leaf("input", 1, 1, 6)
        const b = leaf("input", 1, 7, 6)
        const root = ensureFlowRoot(gridRoot([a, b]))
        const [row] = rowsOf(root)
        expect(cellsOf(row!).map((c) => c.placement.colSpan)).toEqual([6, 6])
        expect(ids(root)).toEqual([[[a.id], [b.id]]])
    })

    it("apila en una celda los bloques que están uno sobre otro junto a uno alto", () => {
        const tall = leaf("text", 1, 1, 6, 8)
        const top = leaf("input", 1, 7, 6)
        const bottom = leaf("input", 3, 7, 6)
        const root = ensureFlowRoot(gridRoot([tall, top, bottom]))
        expect(ids(root)).toEqual([[[tall.id], [top.id, bottom.id]]])
    })

    it("lleva a sus propias filas los bloques cuyas columnas se cruzan", () => {
        const a = leaf("input", 1, 1, 8)
        const b = leaf("input", 1, 5, 8)
        const root = ensureFlowRoot(gridRoot([a, b]))
        expect(ids(root)).toEqual([[[a.id]], [[b.id]]])
    })

    it("respeta las secciones anidadas con su posición dentro de la hoja", () => {
        const inner = leaf("title", 1, 1, 12)
        const section = createNode("section", { placement: { row: 4, column: 1, colSpan: 12, rowSpan: 3 }, children: [inner] })
        const first = leaf("text", 1, 1, 12)
        const root = ensureFlowRoot(gridRoot([section, first]))
        expect(ids(root)).toEqual([[[first.id]], [[inner.id]]])
    })

    it("no cambia un documento que ya es de flujo", () => {
        const a = leaf("title", 1, 1, 12)
        const once = ensureFlowRoot(gridRoot([a]))
        expect(ensureFlowRoot(once)).toEqual(once)
    })
})

describe("operaciones del flujo", () => {
    const base = () => {
        const a = leaf("title", 1, 1, 12)
        const b = leaf("text", 3, 1, 12)
        return { a, b, root: ensureFlowRoot(gridRoot([a, b])) }
    }

    it("inserta debajo creando una fila nueva", () => {
        const { a, b, root } = base()
        const c = leaf("input", 1, 1, 12)
        const next = insertLeaf(root, c, { kind: "leaf", leafId: a.id, edge: "below" })
        expect(ids(next)).toEqual([[[a.id]], [[c.id]], [[b.id]]])
    })

    it("inserta a la derecha dividiendo la columna", () => {
        const { a, root } = base()
        const c = leaf("input", 1, 1, 12)
        const next = insertLeaf(root, c, { kind: "leaf", leafId: a.id, edge: "right" })
        const row = rowsOf(next)[0]!
        expect(cellsOf(row).map((x) => x.placement.colSpan)).toEqual([6, 6])
        expect(ids(next)[0]).toEqual([[a.id], [c.id]])
    })

    it("inserta a la derecha usando el espacio libre sin encoger al vecino", () => {
        const a = leaf("input", 1, 1, 6)
        const root = ensureFlowRoot(gridRoot([a]))
        const c = leaf("input", 1, 1, 12)
        const next = insertLeaf(root, c, { kind: "leaf", leafId: a.id, edge: "right" })
        expect(cellsOf(rowsOf(next)[0]!).map((x) => x.placement.colSpan)).toEqual([6, 6])
    })

    it("inserta al final", () => {
        const { a, b, root } = base()
        const c = leaf("input", 1, 1, 12)
        expect(ids(insertLeaf(root, c, { kind: "end" }))).toEqual([[[a.id]], [[b.id]], [[c.id]]])
    })

    it("mueve un bloque y limpia la fila que queda vacía", () => {
        const { a, b, root } = base()
        const next = moveLeaf(root, a.id, { kind: "leaf", leafId: b.id, edge: "left" })
        expect(ids(next)).toEqual([[[a.id], [b.id]]])
    })

    it("ignora mover un bloque sobre sí mismo", () => {
        const { a, root } = base()
        expect(moveLeaf(root, a.id, { kind: "leaf", leafId: a.id, edge: "below" })).toBe(root)
    })

    it("al quitar un bloque desaparece su fila", () => {
        const { a, b, root } = base()
        expect(ids(removeNode(root, a.id))).toEqual([[[b.id]]])
    })

    it("al quitar un bloque, el que queda en la fila ocupa todo el ancho", () => {
        const a = leaf("input", 1, 1, 6)
        const b = leaf("input", 1, 7, 6)
        const root = ensureFlowRoot(gridRoot([a, b]))
        const next = removeNode(root, a.id)
        expect(cellsOf(rowsOf(next)[0]!).map((x) => x.placement.colSpan)).toEqual([12])
    })

    it("al mover un bloque fuera de su fila, el vecino se expande", () => {
        const a = leaf("input", 1, 1, 4)
        const b = leaf("input", 1, 5, 4)
        const c = leaf("input", 1, 9, 4)
        const d = leaf("title", 5, 1, 12)
        const root = ensureFlowRoot(gridRoot([a, b, c, d]))
        const next = moveLeaf(root, c.id, { kind: "leaf", leafId: d.id, edge: "below" })
        expect(cellsOf(rowsOf(next)[0]!).map((x) => x.placement.colSpan)).toEqual([6, 6])
    })

    it("cambia el ancho de una columna con su vecina", () => {
        const a = leaf("input", 1, 1, 6)
        const b = leaf("input", 1, 7, 6)
        const root = ensureFlowRoot(gridRoot([a, b]))
        const cell = locateLeaf(root, a.id)!.cell
        const next = setCellSpan(root, cell.id, 9)
        expect(cellsOf(rowsOf(next)[0]!).map((x) => x.placement.colSpan)).toEqual([9, 3])
    })
})
