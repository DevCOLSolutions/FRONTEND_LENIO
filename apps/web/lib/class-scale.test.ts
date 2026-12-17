import { describe, expect, it } from "vitest"
import { originDescription, scaleOrigin } from "./class-scale"

describe("origen de la escala de una clase", () => {
  it("sin plantilla de origen", () => {
    expect(scaleOrigin({})).toEqual({ kind: "none" })
    expect(scaleOrigin({ sourceTemplate: null, sourceTemplateModified: true })).toEqual({ kind: "none" })
    expect(originDescription({ kind: "none" })).toBe("Esta clase no parte de una escala guardada.")
  })
  it("con plantilla sin cambios", () => {
    const o = scaleOrigin({ sourceTemplate: { name: " Escala MEN " }, sourceTemplateModified: false })
    expect(o).toEqual({ kind: "from", name: "Escala MEN", modified: false })
    expect(originDescription(o)).toBe("Creada desde «Escala MEN».")
  })
  it("con plantilla modificada", () => {
    const o = scaleOrigin({ sourceTemplate: { name: "Escala MEN" }, sourceTemplateModified: true })
    expect(originDescription(o)).toBe("Creada desde «Escala MEN», con cambios propios de esta clase.")
  })
})
