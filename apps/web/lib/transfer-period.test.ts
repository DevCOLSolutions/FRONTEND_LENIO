import { describe, expect, it } from "vitest"
import { transferPeriodName } from "./transfer-period"

const periods = [
    { name: "Bimestre 1", startDate: "2026-01-15", endDate: "2026-03-30" },
    { name: "Bimestre 2", startDate: "2026-04-01", endDate: "2026-06-15" },
]

describe("transferPeriodName", () => {
    it("da el periodo en que cayó el traslado", () => {
        expect(transferPeriodName(periods, "2026-05-10T15:00:00Z")).toBe("Bimestre 2")
    })
    it("no adivina cuando ningún periodo cubre la fecha", () => {
        expect(transferPeriodName(periods, "2026-12-22T15:00:00Z")).toBeUndefined()
    })
})
