import { describe, expect, it } from "vitest"
import { copiedText, nextYearDraft } from "./copy-school-year"

describe("copiar al año siguiente", () => {
    it("calendario A: el año que sigue, de enero a noviembre", () => {
        expect(nextYearDraft({ startDate: "2027-01-18", endDate: "2027-11-26" })).toEqual({ name: "2028", startDate: "2028-01-17", endDate: "2028-11-24" })
    })

    it("calendario B: conserva el nombre de dos años", () => {
        expect(nextYearDraft({ startDate: "2026-08-17", endDate: "2027-06-18" })).toMatchObject({ name: "2027-2028", startDate: "2027-08-16" })
    })

    it("cuenta lo que quedó listo", () => {
        expect(copiedText({ courses: 8, classes: 1 })).toBe("Quedó en planeación con 8 cursos y 1 clase sin docente.")
    })
})
