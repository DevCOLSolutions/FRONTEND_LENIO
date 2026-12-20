import { describe, expect, it } from "vitest"
import { suggestedSchoolYearDates } from "./suggested-school-year-dates"

describe("fechas sugeridas del año escolar", () => {
    it("calendario A: de mediados de enero a finales de noviembre del mismo año", () => {
        expect(suggestedSchoolYearDates(2026, "A")).toEqual({ startDate: "2026-01-19", endDate: "2026-11-27" })
        expect(suggestedSchoolYearDates(2027, "A")).toEqual({ startDate: "2027-01-18", endDate: "2027-11-26" })
    })

    it("calendario B: de mediados de agosto a mediados de junio del año siguiente", () => {
        expect(suggestedSchoolYearDates(2026, "B")).toEqual({ startDate: "2026-08-17", endDate: "2027-06-18" })
        expect(suggestedSchoolYearDates(2027, "B")).toEqual({ startDate: "2027-08-16", endDate: "2028-06-16" })
    })

    it("empieza siempre en lunes y termina siempre en viernes", () => {
        for (const calendar of ["A", "B"] as const) {
            for (const year of [2025, 2026, 2027, 2028]) {
                const { startDate, endDate } = suggestedSchoolYearDates(year, calendar)
                expect(new Date(`${startDate}T12:00:00`).getDay()).toBe(1)
                expect(new Date(`${endDate}T12:00:00`).getDay()).toBe(5)
            }
        }
    })
})
