import { describe, expect, it } from "vitest"
import { appliedText, areaColor, toCriteria, toStructure } from "./area-evaluation"

describe("evaluación del área", () => {
    it("abre en el asistente lo que el área ya decidió y lo guarda igual", () => {
        const saved = [
            { name: "Saber", weight: 33.33, colorHex: "#3E8B76", instruments: [{ name: "Quices", weight: 100 }] },
            { name: "Hacer", weight: 66.67, colorHex: null, instruments: [] },
        ]
        expect(toCriteria(toStructure(saved))).toEqual(saved)
    })

    it("siempre envía porcentajes que suman 100", () => {
        const axes = toStructure(["A", "B", "C"].map((name) => ({ name, weight: 33.33, colorHex: null, instruments: [] })))
        expect(toCriteria(axes).reduce((sum, c) => sum + Math.round(c.weight * 100), 0)).toBe(10000)
    })

    it("dice qué pasó con las clases", () => {
        expect(appliedText({ updated: 8, kept: 1 })).toBe("La aplicamos a 8 clases. En 1 clase no cambiamos los periodos que ya tienen actividades o que armó su docente.")
        expect(appliedText({ updated: 0, kept: 0 })).toContain("empezarán")
    })

    it("da a cada área el color de sus clases", () => {
        expect(areaColor(0)).toBe("#3E8B76")
        expect(areaColor(14)).toBe(areaColor(2))
    })
})
