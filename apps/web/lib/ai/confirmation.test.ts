import { describe, expect, it } from "vitest"
import { CONFIRMATION_PHRASES, confirmationMessage, eventWhen, stableIndex } from "./confirmation"
import type { AiClassCard, AiEventCard } from "@/types/ai"

const event = (operation: AiEventCard["operation"]): AiEventCard => ({
  kind: "calendarEvent",
  operation,
  event: { title: "Reunión de padres", type: "Meeting", isAllDay: false, startLocal: "2026-12-18T15:00", endLocal: "2026-12-18T16:00" },
})
const klass: AiClassCard = {
  kind: "class",
  operation: "create",
  class: { name: "Geometría 6A", area: { name: "Matemáticas" }, subject: { name: "Geometría" }, grade: { name: "Sexto" }, academicYear: 2026, colorId: "slate" },
}

describe("stableIndex", () => {
  it("siempre da el mismo número para la misma propuesta y queda dentro del rango", () => {
    expect(stableIndex("act-123", 7)).toBe(stableIndex("act-123", 7))
    for (const seed of ["a", "b", "c", "act-1", "act-2", "act-3"]) expect(stableIndex(seed, 7)).toBeLessThan(7)
  })
  it("reparte las propuestas entre varias frases", () => {
    const used = new Set(Array.from({ length: 60 }, (_, i) => stableIndex(`act-${i}`, 7)))
    expect(used.size).toBeGreaterThan(4)
  })
})

describe("confirmationMessage", () => {
  it("hay siete frases por tipo y ninguna deja huecos sin llenar", () => {
    for (const phrases of Object.values(CONFIRMATION_PHRASES)) expect(phrases).toHaveLength(7)
    for (const op of ["create", "update", "delete"] as const) {
      for (let i = 0; i < 40; i++) expect(confirmationMessage(event(op), `a${i}`)).not.toMatch(/[{}]/)
    }
    for (let i = 0; i < 40; i++) expect(confirmationMessage(klass, `a${i}`)).toContain("Geometría 6A")
  })
  it("incluye la fecha en minúscula dentro de la frase", () => {
    expect(eventWhen("2026-12-18T15:00", "2026-12-18T16:00", false)).toBe("el viernes 18 de diciembre a las 3:00 p. m.")
    expect(eventWhen("2026-12-18", undefined, true)).toBe("el viernes 18 de diciembre, todo el día")
  })
  it("no deja doble punto cuando la hora termina en p. m.", () => {
    for (let i = 0; i < 40; i++) expect(confirmationMessage(event("create"), `a${i}`)).not.toContain("..")
  })
  it("sin tarjeta no hay mensaje", () => {
    expect(confirmationMessage(null, "x")).toBeNull()
  })
  it("todas las frases hablan en plural o en forma impersonal del equipo, sin voz pasiva de 'se'", () => {
    for (const phrases of Object.values(CONFIRMATION_PHRASES)) for (const p of phrases) expect(p).not.toMatch(/\bSe (creó|encontr|cancel|actualiz)/)
  })
})
