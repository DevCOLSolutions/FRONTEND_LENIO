import { describe, expect, it } from "vitest"
import { newSchoolYearStart, schoolYearNameReason } from "./new-school-year"

describe("año escolar nuevo", () => {
    it("nace activo si no hay otro activo", () => {
        expect(newSchoolYearStart(false)).toEqual({ status: "active", isCurrentActive: true })
    })

    it("nace en planeación si ya hay uno activo, sin cerrarlo", () => {
        expect(newSchoolYearStart(true)).toEqual({ status: "planning", isCurrentActive: false })
    })

    it("explica el nombre según el calendario", () => {
        expect(schoolYearNameReason(2026, "A")).toBe("Tu año escolar se llamará 2026 porque el calendario A corre dentro de un mismo año.")
        expect(schoolYearNameReason(2026, "B")).toBe("Tu año escolar se llamará 2026-2027 porque el calendario B abarca dos años.")
        expect(schoolYearNameReason(2026, "")).toBe("Elige un calendario para ver cómo se llamará tu año escolar.")
    })
})
