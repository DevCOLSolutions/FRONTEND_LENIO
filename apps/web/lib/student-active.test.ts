import { describe, expect, it } from "vitest"
import { isStudentActive } from "./student-active"

describe("isStudentActive", () => {
    it("es activo cuando nada dice lo contrario", () => {
        expect(isStudentActive({})).toBe(true)
        expect(isStudentActive({ status: "Active", isActive: true })).toBe(true)
    })
    it("no es activo si está inactivo o ya no está matriculado", () => {
        expect(isStudentActive({ status: "Active", isActive: false })).toBe(false)
        expect(isStudentActive({ status: "Withdrawn" })).toBe(false)
    })
})
