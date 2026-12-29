import { describe, expect, it } from "vitest"
import { appliedText, draftIssue, newCriterion, newRow, splitEvenly, summary, toCriteria, toDraft, total } from "./area-evaluation"

describe("evaluación del área", () => {
    it("propone un punto de partida que ya suma 100", () => {
        expect(draftIssue(toDraft([]))).toBeNull()
    })

    it("abre lo que el área ya decidió sin cambiarlo", () => {
        const saved = [{ name: "Saber", weight: 33.33, instruments: [{ name: "Quices", weight: 100 }] }, { name: "Hacer", weight: 66.67, instruments: [] }]
        expect(toCriteria(toDraft(saved))).toEqual(saved)
    })

    it("acepta coma decimal y no se equivoca al sumar", () => {
        const rows = [newRow("A", "33,3"), newRow("B", "33.3"), newRow("C", "33,4")]
        expect(total(rows)).toBe(100)
    })

    it("reparte por igual y siempre suma 100", () => {
        for (const count of [1, 3, 7, 12]) expect(total(splitEvenly(Array.from({ length: count }, () => newRow())))).toBe(100)
        expect(splitEvenly([newRow(), newRow(), newRow()]).map((r) => r.weight)).toEqual(["34", "33", "33"])
    })

    it("dice qué falta", () => {
        expect(draftIssue([])).toContain("al menos un eje")
        expect(draftIssue([newCriterion("Saber", "60")])).toContain("suman 60 %")
        expect(draftIssue([newCriterion("", "100")])).toContain("nombre que falta")
        expect(draftIssue([newCriterion("Saber", "50"), newCriterion("saber ", "50")])).toContain("repetido")
        expect(draftIssue([newCriterion("Saber", "100"), newCriterion("Hacer", "0")])).toContain("mayor que cero")
        expect(draftIssue([{ ...newCriterion("Saber", "100"), instruments: [newRow("Quices", "40")] }])).toContain("«Saber»")
    })

    it("resume lo decidido y lo que pasó con las clases", () => {
        expect(summary([{ name: "Saber", weight: 40, instruments: [] }, { name: "Hacer", weight: 60, instruments: [] }])).toBe("Saber 40 % · Hacer 60 %")
        expect(appliedText({ updated: 8, kept: 1 })).toBe("La aplicamos a 8 clases. En 1 clase no cambiamos los periodos que ya tienen actividades o que armó su docente.")
        expect(appliedText({ updated: 0, kept: 0 })).toContain("empezarán")
    })
})
