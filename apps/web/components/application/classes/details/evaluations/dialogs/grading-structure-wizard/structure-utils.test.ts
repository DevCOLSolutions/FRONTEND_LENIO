import { describe, expect, it } from "vitest"
import {
    TOTAL_BPS,
    buildBulkNodes,
    copyInstrumentsToEmptyAxes,
    percentagesToBps,
    validateStructure,
    withEqualWeights,
    type DraftNode,
} from "./structure-utils"

const node = (id: string, weight: string, children: DraftNode[] = [], name = `N ${id}`): DraftNode => ({
    id,
    name,
    weight,
    children,
})

describe("percentagesToBps", () => {
    it("siempre suma 10.000", () => {
        for (const input of [[50, 50], [33.33, 33.33, 33.34], [1, 1, 1], [40, 40, 20], [100], [0.1, 99.9]]) {
            expect(percentagesToBps(input).reduce((a, b) => a + b, 0)).toBe(TOTAL_BPS)
        }
    })
    it("conserva proporciones exactas", () => {
        expect(percentagesToBps([40, 40, 20])).toEqual([4000, 4000, 2000])
    })
    it("reparte el resto al mayor residuo", () => {
        expect(percentagesToBps([1, 1, 1])).toEqual([3334, 3333, 3333])
    })
    it("devuelve vacío o ceros sin datos", () => {
        expect(percentagesToBps([])).toEqual([])
        expect(percentagesToBps([0, 0])).toEqual([0, 0])
    })
})

describe("withEqualWeights", () => {
    it("reparte y suma 100", () => {
        const items = withEqualWeights([{ weight: "" }, { weight: "" }, { weight: "" }])
        expect(items.map((i) => i.weight)).toEqual(["33.33", "33.33", "33.34"])
    })
})

describe("validateStructure", () => {
    it("exige al menos un eje", () => {
        const v = validateStructure([])
        expect(v.isValid).toBe(false)
        expect(v.list).toBeTruthy()
    })
    it("acepta ejes que suman 100 sin instrumentos", () => {
        expect(validateStructure([node("a", "60"), node("b", "40")]).isValid).toBe(true)
    })
    it("rechaza ejes que no suman 100", () => {
        const v = validateStructure([node("a", "60"), node("b", "30")])
        expect(v.isValid).toBe(false)
        expect(v.list).toContain("90")
    })
    it("exige que los instrumentos de un eje sumen 100", () => {
        const v = validateStructure([node("a", "100", [node("i1", "50"), node("i2", "30")])])
        expect(v.isValid).toBe(false)
        expect(v.byNode.a?.children).toContain("80")
    })
    it("exige que las actividades de un instrumento sumen 100", () => {
        const v = validateStructure([node("a", "100", [node("i", "100", [node("x", "60")])])])
        expect(v.isValid).toBe(false)
        expect(v.byNode.i?.children).toContain("60")
    })
    it("acepta un árbol completo válido", () => {
        const tree = [
            node("a", "70", [node("i1", "50", [node("x1", "50"), node("x2", "50")]), node("i2", "50")]),
            node("b", "30"),
        ]
        expect(validateStructure(tree).isValid).toBe(true)
    })
    it("marca nombres y pesos inválidos en cualquier nivel", () => {
        const v = validateStructure([{ id: "a", name: " ", weight: "", children: [node("i", "0", [], "")] }])
        expect(v.byNode.a?.name).toBeTruthy()
        expect(v.byNode.a?.weight).toBeTruthy()
        expect(v.byNode.i?.name).toBeTruthy()
        expect(v.byNode.i?.weight).toBeTruthy()
    })
})

describe("buildBulkNodes", () => {
    it("arma ejes e instrumentos (Group) con actividades (Leaf) y pesos locales que suman 10.000", () => {
        const nodes = buildBulkNodes([
            node("a", "60", [node("i1", "50", [node("x1", "50"), node("x2", "50")]), node("i2", "50")]),
            node("b", "40"),
        ])
        expect(nodes[0]).toMatchObject({ weightBps: 6000, nodeType: 1, orderIndex: 1 })
        const instruments = nodes[0]?.children ?? []
        expect(instruments.map((i) => [i.nodeType, i.weightBps])).toEqual([[1, 5000], [1, 5000]])
        expect(instruments[0]?.children?.map((x) => [x.nodeType, x.weightBps])).toEqual([[2, 5000], [2, 5000]])
        expect(nodes[1]?.weightBps).toBe(4000)
    })
})

describe("copyInstrumentsToEmptyAxes", () => {
    const makeId = (() => {
        let n = 0
        return () => `new-${n++}`
    })()

    it("copia nombres y porcentajes solo a los ejes sin instrumentos, sin actividades", () => {
        const axes = [
            node("a", "40", [node("i1", "50", [node("x", "100")], "Taller"), node("i2", "50", [], "Quiz")]),
            node("b", "30"),
            node("c", "30", [node("ci", "100", [], "Propio")]),
        ]
        const result = copyInstrumentsToEmptyAxes(axes, "a", makeId)
        expect(result[1]?.children.map((c) => [c.name, c.weight, c.children.length])).toEqual([["Taller", "50", 0], ["Quiz", "50", 0]])
        expect(result[2]?.children[0]?.name).toBe("Propio")
        expect(result[0]).toBe(axes[0])
        expect(new Set(result[1]?.children.map((c) => c.id)).size).toBe(2)
    })
})
