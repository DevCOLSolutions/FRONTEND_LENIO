import { describe, expect, it } from "vitest"
import { layoutDayEvents } from "./calendar-utils"

const at = (h: number, m = 0) => new Date(2026, 11, 18, h, m).toISOString()
const ev = (id: string, s: [number, number?], e: [number, number?]) => ({ id, startAtUtc: at(...s), endAtUtc: at(...e) })

describe("layoutDayEvents", () => {
  it("coloca un evento según su hora de inicio y fin", () => {
    const [p] = layoutDayEvents([ev("a", [15], [16])])
    expect(p).toMatchObject({ startMin: 900, endMin: 960, column: 0, columns: 1 })
  })
  it("los eventos que se cruzan comparten columnas", () => {
    const [a, b] = layoutDayEvents([ev("a", [8], [9, 30]), ev("b", [9], [10])])
    expect(a).toMatchObject({ column: 0, columns: 2 })
    expect(b).toMatchObject({ column: 1, columns: 2 })
  })
  it("los eventos seguidos no se cruzan", () => {
    const [a, b] = layoutDayEvents([ev("a", [8], [9]), ev("b", [9], [10])])
    expect(a?.columns).toBe(1)
    expect(b?.columns).toBe(1)
  })
  it("un evento muy corto ocupa al menos 30 minutos", () => {
    const [p] = layoutDayEvents([ev("a", [8], [8, 5])])
    expect(p?.endMin).toBe(510)
  })
})
