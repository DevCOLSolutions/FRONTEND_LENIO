import { describe, expect, it } from "vitest"
import type { GradebookStudent } from "@/types/gradebook"
import { canRecoverPeriod, parseScore, recoveryText, resolveRecovery } from "./period-recovery"

const student = (over: Partial<GradebookStudent>): GradebookStudent => ({ id: "s", firstName: "Luis", lastName: "Mora", fullName: "Luis Mora", ...over })
const cell = (score: number | null, isExcused = false) => ({ nodeId: "n", score, isExcused })

describe("recuperación del periodo", () => {
    it("aplica la regla del colegio y nunca baja la nota", () => {
        expect(resolveRecovery(2, 4.5, 3, "UpToPassing")).toBe(3)
        expect(resolveRecovery(2, 4.5, 3, "RecoveryScore")).toBe(4.5)
        expect(resolveRecovery(2, 2.6, 3, "UpToPassing")).toBe(2.6)
        expect(resolveRecovery(2, 1.5, 3, "RecoveryScore")).toBe(2)
    })

    it("cuenta qué pasó", () => {
        expect(recoveryText({ originalGrade: 2, score: 4.5, date: "2027-04-10", rule: "UpToPassing" }, 3, 1)).toBe(
            "Perdió con 2.0, sacó 4.5 en la recuperación y quedó en 3.0"
        )
    })

    it("solo la ofrece a quien perdió con todo calificado", () => {
        const failed = { finalGrade: 2, gradedWeightPercentage: 100 }
        expect(canRecoverPeriod(student({ ...failed, cells: [cell(2)] }), 3, false)).toBe(true)
        expect(canRecoverPeriod(student({ ...failed, gradedWeightPercentage: 50, cells: [cell(2), cell(null, true)] }), 3, false)).toBe(true)
        expect(canRecoverPeriod(student({ ...failed, gradedWeightPercentage: 50, cells: [cell(2), cell(null)] }), 3, false)).toBe(false)
        expect(canRecoverPeriod(student({ finalGrade: 3, gradedWeightPercentage: 100, cells: [cell(3)] }), 3, true)).toBe(false)
        expect(canRecoverPeriod(student({ finalGrade: null }), 3, true)).toBe(false)
    })

    it("espera a que todos los ejes tengan nota, salvo que el periodo esté cerrado", () => {
        const partial = student({ finalGrade: 2, gradedWeightPercentage: 40, cells: [cell(2)] })
        expect(canRecoverPeriod(partial, 3, false)).toBe(false)
        expect(canRecoverPeriod(partial, 3, true)).toBe(true)
    })

    it("a quien ya recuperó se le puede corregir", () => {
        const recovery = { originalGrade: 2.4, score: 5, date: "2027-04-10", rule: "UpToPassing" } as const
        expect(canRecoverPeriod(student({ finalGrade: 3, recovery }), 3, false)).toBe(true)
    })

    it("lee la nota con coma o punto y dentro de la escala", () => {
        expect(parseScore("4,5", 1, 5)).toBe(4.5)
        expect(parseScore("5.1", 1, 5)).toBeNull()
        expect(parseScore("", 0, 5)).toBeNull()
        expect(parseScore("x", 0, 5)).toBeNull()
    })
})
