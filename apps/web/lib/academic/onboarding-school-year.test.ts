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

    it("abrevia el año según su nombre: 2026 → 26 y 2026-2027 → 26-27", () => {
        expect(schoolYearShortLabel("2026", 2026)).toBe("26")
        expect(schoolYearShortLabel("2026-2027", 2026)).toBe("26-27")
        expect(schoolYearShortLabel("2099-2100", 2099)).toBe("99-00")
        expect(schoolYearShortLabel("Año de prueba", 2026)).toBe("26")
    })
})
