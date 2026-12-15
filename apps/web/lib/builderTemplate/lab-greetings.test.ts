import { describe, expect, it } from "vitest"
import { dayPeriodOf, pickGreeting } from "./lab-greetings"

const days = Array.from({ length: 60 }, (_, i) => `2026-${String(Math.floor(i / 28) + 10).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`)

describe("saludos del asistente de Lenio", () => {
    it("clasifica la hora del día", () => {
        expect(dayPeriodOf(5)).toBe("manana")
        expect(dayPeriodOf(12)).toBe("tarde")
        expect(dayPeriodOf(19)).toBe("noche")
        expect(dayPeriodOf(3)).toBe("noche")
    })

    it("da el mismo saludo el mismo día y momento, aunque se recargue", () => {
        const input = { date: "2026-12-14", hour: 9, name: "Andrés", hasDocs: true }
        expect(pickGreeting(input)).toBe(pickGreeting(input))
    })

    it("nunca deja la marca del nombre sin reemplazar ni usa nombre si no se conoce", () => {
        for (const date of days) {
            expect(pickGreeting({ date, hour: 9, name: "Andrés", hasDocs: true })).not.toContain("{nombre}")
            expect(pickGreeting({ date, hour: 9, hasDocs: true })).not.toContain("{nombre}")
        }
    })

    it("usa el nombre solo en una parte de los días", () => {
        const withName = days.filter((date) => pickGreeting({ date, hour: 9, name: "Andrés", hasDocs: true }).includes("Andrés")).length
        expect(withName).toBeGreaterThan(0)
        expect(withName).toBeLessThan(days.length * 0.6)
    })

    it("no ofrece retomar si no hay documentos", () => {
        for (const date of days) {
            expect(pickGreeting({ date, hour: 14, name: "Ana", hasDocs: false })).not.toMatch(/Retom|esperando/)
        }
    })

    it("solo propone la primera clase si el espacio no tiene clases", () => {
        for (const date of days) {
            expect(pickGreeting({ date, hour: 14, hasDocs: false, hasClasses: true })).not.toContain("primera clase")
        }
    })
})
