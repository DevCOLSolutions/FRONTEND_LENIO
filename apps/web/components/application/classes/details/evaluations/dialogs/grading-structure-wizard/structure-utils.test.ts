import { describe, expect, it } from "vitest"
import {
    TOTAL_BPS,
    buildBulkNodes,
    cloneNodes,
    copyActivitiesToNamesakes,
    hasNamesake,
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

describe("copyActivitiesToNamesakes", () => {
    let n = 0
    const makeId = () => `copy-${++n}`
    const axes = [
        node("a", "50", [node("i1", "100", [node("t1", "100", [], "Taller 1")], "Talleres")]),
        node("b", "50", [node("i2", "100", [], " talleres "), node("i3", "0", [], "Tareas")]),
    ]

    it("copia las actividades a los instrumentos con el mismo nombre, con ids nuevos", () => {
        const result = copyActivitiesToNamesakes(axes, "i1", makeId)
        expect(result[1]!.children[0]!.children.map((a) => a.name)).toEqual(["Taller 1"])
        expect(result[1]!.children[0]!.children[0]!.id).not.toBe("t1")
        expect(result[1]!.children[1]!.children).toEqual([])
    })

    it("sabe si hay a quién copiar", () => {
        expect(hasNamesake(axes, axes[0]!.children[0]!)).toBe(true)
        expect(hasNamesake(axes, axes[1]!.children[1]!)).toBe(false)
    })

    it("cloneNodes no comparte ids con el original", () => {
        expect(cloneNodes(axes, makeId)[0]!.children[0]!.id).not.toBe("i1")
    })
})
