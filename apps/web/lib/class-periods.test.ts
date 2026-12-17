import { describe, expect, it } from "vitest"
import { formatWeight, parseWeight, validatePeriodEdits } from "./class-periods"

describe("parseWeight", () => {
  it("acepta coma o punto y vacío da NaN", () => {
    expect(parseWeight("33,5")).toBe(33.5)
    expect(parseWeight(" 25 ")).toBe(25)
    expect(parseWeight("")).toBeNaN()
    expect(parseWeight("abc")).toBeNaN()
  })
})

describe("validatePeriodEdits", () => {
  const ok = [
    { id: "a", name: "Trimestre 1", weightPercentage: 33.33 },
    { id: "b", name: "Trimestre 2", weightPercentage: 33.33 },
    { id: "c", name: "Trimestre 3", weightPercentage: 33.34 },
  ]
  it("no marca errores cuando los pesos suman 100", () => {
    const r = validatePeriodEdits(ok)
    expect(r.byPeriod).toEqual({})
    expect(r.totalError).toBeUndefined()
  })
  it("avisa cuando no suman 100", () => {
    const r = validatePeriodEdits([{ ...ok[0]!, weightPercentage: 40 }, ok[1]!, ok[2]!])
    expect(r.totalError).toContain("deben sumar 100")
  })
  it("marca nombre vacío y repetido", () => {
    expect(validatePeriodEdits([{ ...ok[0]!, name: "  " }, ok[1]!, ok[2]!]).byPeriod.a).toMatch(/nombre/)
    const dup = validatePeriodEdits([ok[0]!, { ...ok[1]!, name: "trimestre 1" }, ok[2]!])
    expect(dup.byPeriod.a).toBeDefined()
    expect(dup.byPeriod.b).toBeDefined()
  })
  it("marca un peso inválido", () => {
    expect(validatePeriodEdits([{ ...ok[0]!, weightPercentage: Number.NaN }, ok[1]!, ok[2]!]).byPeriod.a).toMatch(/0 y 100/)
    expect(validatePeriodEdits([{ ...ok[0]!, weightPercentage: 120 }, ok[1]!, ok[2]!]).byPeriod.a).toMatch(/0 y 100/)
  })
})

describe("formatWeight", () => {
  it("quita ceros de más", () => {
    expect(formatWeight(25)).toBe("25")
    expect(formatWeight(33.333)).toBe("33,33")
  })
})
