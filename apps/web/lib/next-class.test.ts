import { describe, expect, it } from "vitest"
import { dueLabel, findNextClass, timeLabel } from "./next-class"

// 2026-12-17 es jueves (dayNumber 4)
const slots = [
    { dayNumber: 1, startTime: "07:00:00", endTime: "08:30:00" },
    { dayNumber: 4, startTime: "09:00", endTime: "10:30" },
]

describe("findNextClass", () => {
    it("hoy si la franja aún no termina", () => {
        const n = findNextClass(slots, new Date(2026, 11, 17, 8, 0))
        expect(n?.offset).toBe(0)
        expect(n?.slot.dayNumber).toBe(4)
    })
    it("pasa al lunes si hoy ya terminó", () => {
        const n = findNextClass(slots, new Date(2026, 11, 17, 11, 0))
        expect(n?.slot.dayNumber).toBe(1)
        expect(n?.offset).toBe(4)
    })
    it("sin franjas no hay próxima clase", () => {
        expect(findNextClass([], new Date())).toBeNull()
    })
})

describe("etiquetas", () => {
    it("formatea la hora", () => {
        expect(timeLabel("07:00:00")).toBe("7:00 a. m.")
        expect(timeLabel("13:30")).toBe("1:30 p. m.")
    })
    it("fecha de vencimiento", () => {
        const now = new Date(2026, 11, 17, 9, 0)
        expect(dueLabel(new Date(2026, 11, 18, 12, 0).toISOString(), now)).toBe("Vence mañana")
        expect(dueLabel(new Date(2026, 11, 20, 12, 0).toISOString(), now)).toBe("Vence en 3 días")
        expect(dueLabel(new Date(2026, 11, 10, 12, 0).toISOString(), now)).toBe("Vencida")
    })
})
