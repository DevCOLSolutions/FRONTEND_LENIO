import { describe, expect, it } from "vitest"
import type { StudentRosterReview } from "@/types/student-roster"
import { canImport, incomingCount, resultText } from "./student-roster"

const review = (over: Partial<StudentRosterReview> = {}): StudentRosterReview => ({
    courses: [
        { name: "6A", new: 2, known: 1, alreadyEnrolled: 4 },
        { name: "6B", new: 0, known: 0, alreadyEnrolled: 3 },
    ],
    problems: [],
    totalProblems: 0,
    ...over,
})

describe("carga de estudiantes", () => {
    it("cuenta solo a quienes entran, no a quienes ya estaban", () => {
        expect(incomingCount(review())).toBe(3)
    })

    it("solo deja confirmar sin problemas y con alguien por matricular", () => {
        expect(canImport(review())).toBe(true)
        expect(canImport(review({ totalProblems: 1 }))).toBe(false)
        expect(canImport(review({ courses: [{ name: "6B", new: 0, known: 0, alreadyEnrolled: 3 }] }))).toBe(false)
    })

    it("cuenta el resultado en singular y plural", () => {
        expect(resultText({ created: 1, enrolled: 0, alreadyEnrolled: 0 })).toBe("Creamos y matriculamos 1 estudiante.")
        expect(resultText({ created: 0, enrolled: 2, alreadyEnrolled: 0 })).toBe("Matriculamos 2 estudiantes que ya tenías.")
        expect(resultText({ created: 5, enrolled: 2, alreadyEnrolled: 0 })).toBe("Creamos 5 estudiantes y matriculamos 2 que ya tenías.")
    })
})
