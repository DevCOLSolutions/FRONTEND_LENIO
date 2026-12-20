import { describe, expect, it } from "vitest"
import type { PeriodDraft } from "./types"
import { PERIOD_TEMPLATES, buildPeriodsFromTemplate, equalWeights, parseWeight, round2, splitSchoolYearRanges, totalWeight, validatePeriods } from "./periods-utils"

const period = (id: string, over: Partial<PeriodDraft> = {}): PeriodDraft => ({
    id,
    name: `P ${id}`,
    weightPercentage: "25",
    startDate: "",
    endDate: "",
    ...over,
})

describe("parseWeight", () => {
    it("acepta punto y coma decimal", () => {
        expect(parseWeight("33.5")).toBe(33.5)
        expect(parseWeight("33,5")).toBe(33.5)
    })
    it("devuelve null con vacío o texto", () => {
        expect(parseWeight("")).toBeNull()
        expect(parseWeight("  ")).toBeNull()
        expect(parseWeight("abc")).toBeNull()
    })
})

describe("equalWeights", () => {
    it("reparte exacto cuando divide bien", () => {
        expect(equalWeights(4)).toEqual([25, 25, 25, 25])
        expect(equalWeights(1)).toEqual([100])
    })
    it("suma siempre 100, cargando el resto al último", () => {
        for (const n of [2, 3, 5, 6, 7, 9]) {
            const weights = equalWeights(n)
            expect(weights).toHaveLength(n)
            expect(round2(weights.reduce((a, b) => a + b, 0))).toBe(100)
        }
        expect(equalWeights(3)).toEqual([33.33, 33.33, 33.34])
    })
    it("devuelve vacío si no hay periodos", () => {
        expect(equalWeights(0)).toEqual([])
    })
})

describe("validatePeriods", () => {
    it("exige al menos un periodo", () => {
        const result = validatePeriods([])
        expect(result.isValid).toBe(false)
        expect(result.empty).toBeTruthy()
    })

    it("acepta periodos válidos que suman 100", () => {
        const result = validatePeriods([period("a", { weightPercentage: "50" }), period("b", { weightPercentage: "50" })])
        expect(result.isValid).toBe(true)
        expect(result.total).toBeUndefined()
    })

    it("rechaza cuando no suman 100 e informa la suma", () => {
        const result = validatePeriods([period("a", { weightPercentage: "40" }), period("b", { weightPercentage: "40" })])
        expect(result.isValid).toBe(false)
        expect(result.total).toContain("80")
    })

    it("tolera diferencias de decimales al sumar 100", () => {
        const result = validatePeriods([
            period("a", { weightPercentage: "33.33" }),
            period("b", { weightPercentage: "33.33" }),
            period("c", { weightPercentage: "33.34" }),
        ])
        expect(result.isValid).toBe(true)
    })

    it("marca nombre vacío y peso inválido por periodo", () => {
        const result = validatePeriods([
            period("a", { name: "  ", weightPercentage: "100" }),
            period("b", { weightPercentage: "" }),
            period("c", { weightPercentage: "0" }),
            period("d", { weightPercentage: "150" }),
        ])
        expect(result.byPeriod.a?.name).toBeTruthy()
        expect(result.byPeriod.b?.weight).toBeTruthy()
        expect(result.byPeriod.c?.weight).toBeTruthy()
        expect(result.byPeriod.d?.weight).toBeTruthy()
        expect(result.isValid).toBe(false)
    })

    it("valida que la fecha de fin no sea anterior a la de inicio (las fechas son opcionales)", () => {
        const bad = validatePeriods([period("a", { weightPercentage: "100", startDate: "2026-06-01", endDate: "2026-03-01" })])
        expect(bad.byPeriod.a?.dates).toBeTruthy()
        expect(bad.isValid).toBe(false)

        const onlyStart = validatePeriods([period("a", { weightPercentage: "100", startDate: "2026-06-01" })])
        expect(onlyStart.isValid).toBe(true)
        const ok = validatePeriods([period("a", { weightPercentage: "100", startDate: "2026-03-01", endDate: "2026-06-01" })])
        expect(ok.isValid).toBe(true)
    })
})

describe("totalWeight", () => {
    it("ignora los pesos que no son números", () => {
        expect(totalWeight([period("a", { weightPercentage: "40" }), period("b", { weightPercentage: "x" }), period("c", { weightPercentage: "10,5" })])).toBe(50.5)
    })
})

describe("buildPeriodsFromTemplate", () => {
    it("genera periodos numerados con pesos que suman 100 y sin fechas", () => {
        let n = 0
        for (const template of PERIOD_TEMPLATES) {
            const periods = buildPeriodsFromTemplate(template, () => `id-${n++}`)
            expect(periods).toHaveLength(template.count)
            expect(periods[0]?.name).toBe(`${template.unitName} 1`)
            expect(periods.every((p) => p.startDate === "" && p.endDate === "")).toBe(true)
            expect(validatePeriods(periods).isValid).toBe(true)
        }
    })
})

describe("splitSchoolYearRanges", () => {
    it("reparte el año en periodos que se siguen sin pisarse ni dejar días sueltos", () => {
        const ranges = splitSchoolYearRanges("2027-08-16", "2028-06-16", 4)!
        expect(ranges).toHaveLength(4)
        expect(ranges[0]!.startDate).toBe("2027-08-16")
        expect(ranges[3]!.endDate).toBe("2028-06-16")
        for (let i = 1; i < ranges.length; i++) {
            const prevEnd = new Date(ranges[i - 1]!.endDate + "T00:00:00Z").getTime()
            const start = new Date(ranges[i]!.startDate + "T00:00:00Z").getTime()
            expect(start - prevEnd).toBe(86_400_000)
        }
    })

    it("con un solo periodo ocupa todo el año", () => {
        expect(splitSchoolYearRanges("2026-01-19", "2026-11-27", 1)).toEqual([{ startDate: "2026-01-19", endDate: "2026-11-27" }])
    })

    it("devuelve null si faltan fechas o no alcanzan los días", () => {
        expect(splitSchoolYearRanges(null, "2026-11-27", 3)).toBeNull()
        expect(splitSchoolYearRanges("2026-01-19", undefined, 3)).toBeNull()
        expect(splitSchoolYearRanges("2026-01-19", "2026-01-20", 4)).toBeNull()
    })

    it("las plantillas reciben fechas cuando se conoce el año escolar", () => {
        const periods = buildPeriodsFromTemplate(PERIOD_TEMPLATES[2]!, () => "x", { startDate: "2026-01-19", endDate: "2026-11-27" })
        expect(periods.map((p) => p.startDate)[0]).toBe("2026-01-19")
        expect(periods.at(-1)!.endDate).toBe("2026-11-27")
        expect(buildPeriodsFromTemplate(PERIOD_TEMPLATES[2]!, () => "x")[0]!.startDate).toBe("")
    })
})
