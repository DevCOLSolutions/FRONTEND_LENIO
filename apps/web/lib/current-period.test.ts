import { describe, expect, it } from "vitest"
import { getPeriodStatus, suggestPeriod, validatePeriodDates, type PeriodLike } from "./current-period"

const p1: PeriodLike = { id: "1", name: "Periodo 1", startDate: "2026-02-01", endDate: "2026-06-30" }
const p2: PeriodLike = { id: "2", name: "Periodo 2", startDate: "2026-07-15", endDate: "2026-11-30" }

describe("getPeriodStatus", () => {
    it("detecta el periodo que contiene hoy, incluidos sus extremos", () => {
        expect(getPeriodStatus([p1, p2], "2026-02-01")).toEqual({ kind: "current", period: p1 })
        expect(getPeriodStatus([p1, p2], "2026-11-30")).toEqual({ kind: "current", period: p2 })
    })
    it("entre dos periodos apunta al siguiente", () => {
        expect(getPeriodStatus([p1, p2], "2026-07-01")).toEqual({ kind: "between", next: p2 })
    })
    it("antes del primero y después del último", () => {
        expect(getPeriodStatus([p1, p2], "2026-01-10")).toEqual({ kind: "before", next: p1 })
        expect(getPeriodStatus([p1, p2], "2026-12-20")).toEqual({ kind: "after", last: p2 })
    })
    it("sin fechas no se puede saber", () => {
        expect(getPeriodStatus([{ name: "A" }, { name: "B", startDate: "2026-01-01" }], "2026-05-05")).toEqual({ kind: "unknown" })
        expect(getPeriodStatus(undefined, "2026-05-05")).toEqual({ kind: "unknown" })
    })
    it("no depende del orden en que llegan", () => {
        expect(getPeriodStatus([p2, p1], "2026-03-01")).toEqual({ kind: "current", period: p1 })
    })
})

describe("suggestPeriod", () => {
    it("sugiere el actual", () => {
        expect(suggestPeriod([p1, p2], "2026-08-01")).toBe(p2)
    })
    it("en vacaciones sugiere el próximo", () => {
        expect(suggestPeriod([p1, p2], "2026-07-01")).toBe(p2)
    })
    it("ignora los cerrados", () => {
        expect(suggestPeriod([{ ...p1, isClosed: true }, p2], "2026-03-01")).toBe(p2)
    })
    it("si ya pasaron todos, el último abierto; si no hay abiertos, ninguno", () => {
        expect(suggestPeriod([p1, p2], "2026-12-20")).toBe(p2)
        expect(suggestPeriod([{ ...p1, isClosed: true }, { ...p2, isClosed: true }], "2026-12-20")).toBeUndefined()
    })
    it("sin fechas no sugiere nada", () => {
        expect(suggestPeriod([{ name: "A" }], "2026-05-05")).toBeUndefined()
    })
})

describe("validatePeriodDates", () => {
    const a = { id: "a", name: "A", startDate: "2026-02-01", endDate: "2026-06-30" }
    const b = { id: "b", name: "B", startDate: "2026-07-15", endDate: "2026-11-30" }
    it("sin errores si no hay fechas o están bien", () => {
        expect(validatePeriodDates([{ id: "x", name: "X" }, { id: "y", name: "Y" }])).toEqual({})
        expect(validatePeriodDates([a, b])).toEqual({})
    })
    it("exige ambas fechas", () => {
        expect(validatePeriodDates([{ id: "x", name: "X", startDate: "2026-01-01" }])).toHaveProperty("x")
    })
    it("el cierre no puede ser anterior al inicio", () => {
        expect(validatePeriodDates([{ id: "x", name: "X", startDate: "2026-05-01", endDate: "2026-04-01" }])).toHaveProperty("x")
    })
    it("detecta cruces entre periodos, incluso si llegan desordenados", () => {
        const errors = validatePeriodDates([{ ...b, startDate: "2026-06-30" }, a])
        expect(errors.a).toContain("B")
        expect(errors.b).toContain("A")
    })
    it("respeta el rango del año escolar cuando se conoce", () => {
        const year = { startDate: "2026-02-01", endDate: "2026-11-30" }
        expect(validatePeriodDates([a, b], year)).toEqual({})
        expect(validatePeriodDates([{ ...a, startDate: "2026-01-10" }], year)).toHaveProperty("a")
        expect(validatePeriodDates([{ ...b, endDate: "2026-12-20" }], year)).toHaveProperty("b")
    })
})
