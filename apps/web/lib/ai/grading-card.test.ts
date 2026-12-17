import { describe, expect, it } from "vitest"
import { formatScore, isValidPassing, levelsWithPassing, levelWeights, parseScore, scaleTypeLabel } from "./grading-card"

const levels = [
  { name: "Bajo", min: 1, max: 2.9, isPassing: false, colorId: "clay" },
  { name: "Básico", min: 3, max: 3.9, isPassing: true, colorId: "amber" },
  { name: "Alto", min: 4, max: 4.5, isPassing: true, colorId: "sky" },
  { name: "Superior", min: 4.6, max: 5, isPassing: true, colorId: "sage" },
]

describe("grading-card", () => {
  it("formatea con coma decimal", () => {
    expect(formatScore(4.5, 1)).toBe("4,5")
    expect(formatScore(5, 1)).toBe("5,0")
    expect(formatScore(100, 0)).toBe("100")
  })
  it("recalcula qué niveles aprueban", () => {
    expect(levelsWithPassing(levels, 4).map((l) => l.isPassing)).toEqual([false, false, true, true])
    expect(levelsWithPassing(levels, 3).map((l) => l.isPassing)).toEqual([false, true, true, true])
  })
  it("valida la nota para aprobar", () => {
    expect(isValidPassing(3, 1, 5)).toBe(true)
    expect(isValidPassing(6, 1, 5)).toBe(false)
    expect(isValidPassing(Number.NaN, 1, 5)).toBe(false)
  })
  it("lee números con coma o punto", () => {
    expect(parseScore("3,5")).toBe(3.5)
    expect(parseScore("3.5")).toBe(3.5)
    expect(parseScore("")).toBeNaN()
  })
  it("pesa los niveles por lo que cubren", () => {
    const w = levelWeights(levels, 1)
    expect(w).toHaveLength(4)
    expect(w[0]!).toBeGreaterThan(w[3]!)
  })
  it("nombra el tipo de escala", () => {
    expect(scaleTypeLabel("quantitative")).toBe("Numérica")
    expect(scaleTypeLabel("otra")).toBe("Personalizada")
  })
})
