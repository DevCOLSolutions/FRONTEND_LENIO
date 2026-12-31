import { describe, expect, it } from "vitest"
import type { PeriodEvent } from "@/types/period-history"
import { lastEventOf, periodEventText, reopeningNote } from "./period-history"

const event = (action: PeriodEvent["action"], periodId = "p1"): PeriodEvent => ({
    id: 1, periodId, periodName: "Periodo 1", action, reason: "Falta una nota", by: "Ana Ruiz", capacity: "Teacher", atUtc: "2027-06-15T10:00:00Z",
})

describe("periodEventText", () => {
    it("dice qué pasó y con qué periodo", () => {
        expect(periodEventText(event("Submitted"))).toBe("Pidió reabrir Periodo 1")
    })
})

describe("reopeningNote", () => {
    it("explica la solicitud pendiente y la que no aceptaron", () => {
        expect(reopeningNote(event("Submitted"))).toContain("Ana Ruiz pidió reabrirlo: «Falta una nota»")
        expect(reopeningNote(event("Declined"))).toBe("Ana Ruiz decidió no reabrirlo: «Falta una nota».")
    })

    it("no dice nada si nadie lo ha pedido", () => {
        expect(reopeningNote(event("Closed"))).toBeNull()
        expect(reopeningNote(undefined)).toBeNull()
    })
})

describe("lastEventOf", () => {
    it("toma el más reciente de ese periodo", () => {
        expect(lastEventOf([event("Closed", "p2"), event("Submitted"), event("Closed")], "p1")?.action).toBe("Submitted")
    })
})
