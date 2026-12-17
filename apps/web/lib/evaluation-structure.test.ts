import { describe, expect, it } from "vitest"
import { copyName, flattenStructure, formatWeight, structureSummary } from "./evaluation-structure"
import type { EvaluationNodeDto } from "@/types/gradebook"

describe("evaluation-structure", () => {
  it("resume categorías y actividades", () => {
    expect(structureSummary({ rootNodes: [{ name: "A", weightPercentage: 100 }], activityCount: 1 })).toBe("1 categoría · 1 actividad")
    expect(structureSummary({ rootNodes: [{ name: "A", weightPercentage: 50 }, { name: "B", weightPercentage: 50 }], activityCount: 12 })).toBe("2 categorías · 12 actividades")
    expect(structureSummary({})).toBe("Sin actividades todavía")
  })
  it("formatea pesos con coma", () => {
    expect(formatWeight(30)).toBe("30 %")
    expect(formatWeight(12.5)).toBe("12,5 %")
  })
  it("aplana el árbol con su profundidad y orden", () => {
    const tree = [
      { id: "g2", name: "Talleres", weightBps: 4000, orderIndex: 2, nodeType: 1, children: [{ id: "l3", name: "Taller 1", weightBps: 10000, orderIndex: 1, nodeType: 2 }] },
      { id: "g1", name: "Quices", weightBps: 6000, orderIndex: 1, nodeType: 1, children: [] },
    ] as EvaluationNodeDto[]
    const rows = flattenStructure(tree)
    expect(rows.map((r) => [r.name, r.depth, r.isGroup])).toEqual([["Quices", 0, true], ["Talleres", 0, true], ["Taller 1", 1, false]])
    expect(rows[1]!.weightPercentage).toBe(40)
  })
  it("nombra copias sin repetir", () => {
    expect(copyName("Mi estructura", [])).toBe("Mi estructura (copia)")
    expect(copyName("Mi estructura", ["mi estructura (copia)"])).toBe("Mi estructura (copia 2)")
  })
})

import { structureDeleteMessage, structureOrigin, structureUsage } from "./evaluation-structure"
describe("uso y origen de las estructuras", () => {
  it("resume cuántas clases la usan", () => {
    expect(structureUsage(0)).toBe("Sin clases todavía")
    expect(structureUsage(1)).toBe("1 clase")
    expect(structureUsage(5)).toBe("5 clases")
  })
  it("avisa al eliminar", () => {
    expect(structureDeleteMessage(undefined)).toMatch(/no cambian/)
    expect(structureDeleteMessage(1)).toBe("Una clase la usa y seguirá igual.")
    expect(structureDeleteMessage(3)).toBe("3 clases la usan y seguirán igual.")
  })
  it("dice de dónde viene la estructura de una clase", () => {
    expect(structureOrigin(null)).toBeNull()
    expect(structureOrigin({ name: "  " })).toBeNull()
    expect(structureOrigin({ name: "Por categorías" })).toBe("Creada desde «Por categorías».")
  })
})
