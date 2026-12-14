import { describe, expect, it } from "vitest"
import { dayPeriodOf, pickGreeting } from "./lab-greetings"

describe("saludos de Lenio Lab", () => {
    it("clasifica la hora del día", () => {
        expect(dayPeriodOf(5)).toBe("manana")
        expect(dayPeriodOf(11)).toBe("manana")
        expect(dayPeriodOf(12)).toBe("tarde")
        expect(dayPeriodOf(18)).toBe("tarde")
        expect(dayPeriodOf(19)).toBe("noche")
        expect(dayPeriodOf(3)).toBe("noche")
    })

    it("da el mismo saludo el mismo día y momento, aunque se recargue", () => {
        const input = { date: "2026-12-14", hour: 9, name: "Andrés", hasDocs: true }
        expect(pickGreeting(input)).toBe(pickGreeting(input))
    })

    it("reemplaza el nombre", () => {
        const text = pickGreeting({ date: "2026-12-14", hour: 9, name: "Andrés", hasDocs: true })
        expect(text).not.toContain("{nombre}")
    })

    it("no ofrece «retomamos» si no hay documentos", () => {
        for (let day = 1; day <= 28; day++) {
            const text = pickGreeting({ date: `2026-11-${String(day).padStart(2, "0")}`, hour: 14, name: "Ana", hasDocs: false })
            expect(text).not.toContain("Retomamos")
        }
    })
})
