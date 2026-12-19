import { describe, expect, it } from "vitest"
import { isValidSchoolYearRange, schoolYearName, schoolYearShortLabel, startYearOptions } from "./onboarding-school-year"

describe("año escolar del onboarding", () => {
    it("ofrece el año anterior, el actual y el siguiente", () => {
        expect(startYearOptions(2026)).toEqual([2025, 2026, 2027])
    })

    it("nombra el año según el calendario: 2026 en A y 2026-2027 en B", () => {
        expect(schoolYearName(2026, "A")).toBe("2026")
        expect(schoolYearName(2026, "B")).toBe("2026-2027")
    })

    it("acepta fechas completas con el cierre igual o posterior al inicio", () => {
        expect(isValidSchoolYearRange("2026-08-17", "2027-06-18")).toBe(true)
        expect(isValidSchoolYearRange("2026-08-17", "2026-08-17")).toBe(true)
    })

    it("rechaza fechas vacías o con el cierre antes del inicio", () => {
        expect(isValidSchoolYearRange("", "2027-06-18")).toBe(false)
        expect(isValidSchoolYearRange("2026-08-17", "")).toBe(false)
        expect(isValidSchoolYearRange("2026-08-17", "2026-08-16")).toBe(false)
    })

    it("abrevia el año para el menú lateral: 26 en A y 26-27 en B", () => {
        expect(schoolYearShortLabel(2026, "A")).toBe("26")
        expect(schoolYearShortLabel(2026, "B")).toBe("26-27")
        expect(schoolYearShortLabel(2099, "B")).toBe("99-00")
        expect(schoolYearShortLabel(2026, null)).toBeNull()
    })
})
