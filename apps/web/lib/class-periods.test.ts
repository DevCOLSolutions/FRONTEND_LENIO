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

import { addPeriodRow, buildPeriodsPayload, periodRowsFrom, removePeriodRow, restorePeriodRow } from "./class-periods"

describe("filas de periodos", () => {
  const original = [
    { id: "a", name: "T1", periodNumber: 1, weightPercentage: 50, startDate: "2026-02-01", endDate: "2026-05-30", isClosed: false },
    { id: "b", name: "T2", periodNumber: 2, weightPercentage: 50, startDate: "2026-06-01", endDate: "2026-11-30", isClosed: true },
  ]
  it("arma las filas desde la clase", () => {
    const rows = periodRowsFrom(original)
    expect(rows.map((r) => r.key)).toEqual(["a", "b"])
    expect(rows[0]!.startDate).toBe("2026-02-01")
  })
  it("agrega un periodo nuevo al final con nombre por defecto", () => {
    const rows = addPeriodRow(periodRowsFrom(original))
    expect(rows[2]).toMatchObject({ key: "new-1", name: "Periodo 3", weight: "" })
    expect(addPeriodRow(rows)[3]!.key).toBe("new-2")
  })
  it("un periodo nuevo se descarta; uno existente se marca y se puede deshacer", () => {
    const rows = addPeriodRow(periodRowsFrom(original))
    expect(removePeriodRow(rows, "new-1")).toHaveLength(2)
    const marked = removePeriodRow(rows, "a", true)
    expect(marked.find((r) => r.key === "a")).toMatchObject({ removed: true, confirmDataLoss: true })
    expect(restorePeriodRow(marked, "a").find((r) => r.key === "a")).toMatchObject({ removed: false, confirmDataLoss: false })
  })
  it("al guardar numera los que quedan y manda los ids con datos confirmados", () => {
    let rows = periodRowsFrom(original)
    rows = removePeriodRow(rows, "a", true)
    rows = addPeriodRow(rows).map((r) => (r.key === "new-1" ? { ...r, weight: "50", startDate: "2026-12-01", endDate: "2026-12-20" } : r))
    const { academicPeriods, confirmDataLossPeriodIds } = buildPeriodsPayload(rows, original)
    expect(confirmDataLossPeriodIds).toEqual(["a"])
    expect(academicPeriods.map((p) => [p.name, p.periodNumber])).toEqual([["T2", 1], ["Periodo 2", 2]])
    expect(academicPeriods[1]).toMatchObject({ weightPercentage: 50, startDate: "2026-12-01", isClosed: false })
    expect(academicPeriods[1]).not.toHaveProperty("id")
  })
  it("quitar uno sin datos no manda confirmación", () => {
    const rows = removePeriodRow(periodRowsFrom(original), "a", false)
    expect(buildPeriodsPayload(rows, original).confirmDataLossPeriodIds).toEqual([])
  })
})

import { periodLossSummary } from "./class-periods"
describe("periodLossSummary", () => {
  const base = { gradesCount: 0, activitiesCount: 0, attendanceRecordsCount: 0, scheduleSlotsCount: 0, consolidatedRecordsCount: 0, cycleExceptionsCount: 0, hasDescriptors: false, assignmentsCount: 0, classPlansCount: 0 }
  it("separa lo que se pierde de lo que se conserva", () => {
    const r = periodLossSummary({ ...base, gradesCount: 142, attendanceRecordsCount: 1, assignmentsCount: 3, classPlansCount: 1, hasDescriptors: true })
    expect(r.lost).toEqual(["142 calificaciones", "1 registro de asistencia", "los descriptores del periodo"])
    expect(r.kept).toEqual(["3 tareas", "1 planeación"])
  })
  it("sin datos no lista nada", () => {
    expect(periodLossSummary(base)).toEqual({ lost: [], kept: [] })
  })
})
