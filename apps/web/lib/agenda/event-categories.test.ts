import { describe, expect, it } from "vitest"
import { countEventsByDay, eventColor, filterByVisibleCategories, heatLevel, isPastEventLocked, isReadOnlyEvent, upcomingEvents } from "./event-categories"

describe("isReadOnlyEvent", () => {
  it("lo académico proyectado (cls_) es de solo lectura", () => {
    expect(isReadOnlyEvent({ id: "cls_abc_20260901_s1" })).toBe(true)
    expect(isReadOnlyEvent({ id: "evt_1" })).toBe(false)
  })
  it("respeta lo que diga el backend", () => {
    expect(isReadOnlyEvent({ id: "evt_1", isReadOnly: true })).toBe(true)
    expect(isReadOnlyEvent({ id: "cls_1", isReadOnly: false })).toBe(false)
  })
})

describe("eventColor", () => {
  it("usa el color de la categoría y, si no hay, el del evento", () => {
    expect(eventColor({ categoryColorHex: "#111111", colorHex: "#222222" })).toBe("#111111")
    expect(eventColor({ categoryColorHex: null, colorHex: "#222222" })).toBe("#222222")
  })
})

describe("filterByVisibleCategories", () => {
  const events = [{ categoryId: "a" }, { categoryId: "b" }, { categoryId: null }]
  it("oculta solo las categorías apagadas", () => {
    expect(filterByVisibleCategories(events, new Set(["a"]))).toEqual([{ categoryId: "b" }, { categoryId: null }])
  })
  it("sin categorías ocultas deja todo", () => {
    expect(filterByVisibleCategories(events, new Set())).toBe(events)
  })
})

describe("countEventsByDay", () => {
  it("cuenta un evento de un día", () => {
    const counts = countEventsByDay([{ startAtUtc: new Date(2026, 8, 3, 8).toISOString(), endAtUtc: new Date(2026, 8, 3, 9).toISOString() }])
    expect(counts.get("2026-09-03")).toBe(1)
  })
  it("un evento de varios días cuenta en cada día", () => {
    const counts = countEventsByDay([{ startAtUtc: new Date(2026, 8, 3, 8).toISOString(), endAtUtc: new Date(2026, 8, 5, 9).toISOString() }])
    expect([...counts.keys()].sort()).toEqual(["2026-09-03", "2026-09-04", "2026-09-05"])
  })
  it("si termina a medianoche exacta no toca el día siguiente", () => {
    const counts = countEventsByDay([{ startAtUtc: new Date(2026, 8, 3, 0).toISOString(), endAtUtc: new Date(2026, 8, 4, 0).toISOString() }])
    expect([...counts.keys()]).toEqual(["2026-09-03"])
  })
})

describe("heatLevel", () => {
  it("0 sin eventos y sube con la carga", () => {
    expect(heatLevel(0, 8)).toBe(0)
    expect(heatLevel(1, 8)).toBe(1)
    expect(heatLevel(3, 8)).toBe(2)
    expect(heatLevel(5, 8)).toBe(3)
    expect(heatLevel(8, 8)).toBe(4)
  })
})

describe("upcomingEvents", () => {
  const at = (h: number, len = 1) => ({ startAtUtc: new Date(2026, 11, 14, h).toISOString(), endAtUtc: new Date(2026, 11, 14, h + len).toISOString() })
  const now = new Date(2026, 11, 14, 10)
  it("deja fuera los que ya terminaron y ordena por inicio", () => {
    const result = upcomingEvents([at(15), at(8), at(11), at(9, 2)], now, 5)
    expect(result.map((e) => new Date(e.startAtUtc).getHours())).toEqual([9, 11, 15])
  })
  it("respeta el límite", () => {
    expect(upcomingEvents([at(11), at(12), at(13), at(14)], now, 3)).toHaveLength(3)
  })
})

describe("isPastEventLocked", () => {
  const now = Date.parse("2026-12-17T12:00:00Z")
  it("bloquea lo que terminó hace más de 24 horas", () => {
    expect(isPastEventLocked({ endAtUtc: "2026-12-16T11:00:00Z" }, now)).toBe(true)
  })
  it("deja editar lo reciente y lo futuro", () => {
    expect(isPastEventLocked({ endAtUtc: "2026-12-17T01:00:00Z" }, now)).toBe(false)
    expect(isPastEventLocked({ endAtUtc: "2026-12-20T01:00:00Z" }, now)).toBe(false)
  })
})
