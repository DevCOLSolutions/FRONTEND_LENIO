import { describe, expect, it } from "vitest"
import { changedByText, gradeText } from "./grade-history"

describe("gradeText", () => {
    it("usa los decimales de la escala del colegio", () => {
        expect(gradeText(4, false, 1)).toBe("4.0")
        expect(gradeText(85, false, 0)).toBe("85")
    })

    it("distingue sin nota, cero y excusado", () => {
        expect(gradeText(null, false, 1)).toBe("sin nota")
        expect(gradeText(0, false, 1)).toBe("0.0")
        expect(gradeText(null, true, 1)).toBe("excusado")
    })
})

describe("changedByText", () => {
    it("dice quién y con qué rol", () => {
        expect(changedByText({ changedBy: "Ana Ruiz", capacity: "Teacher" })).toBe("Ana Ruiz · Docente")
        expect(changedByText({ changedBy: "Ana Ruiz", capacity: "Otro" })).toBe("Ana Ruiz")
    })
})
