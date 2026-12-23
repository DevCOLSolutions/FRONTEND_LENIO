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
    expect(originDescription(o)).toBe("Usaste la plantilla Escala MEN. Aplica a todos los periodos.")
  })
  it("con plantilla modificada", () => {
    const o = scaleOrigin({ sourceTemplate: { name: "Escala MEN" }, sourceTemplateModified: true })
    expect(originDescription(o)).toBe("Usaste la plantilla Escala MEN y le hiciste cambios solo para esta clase.")
  })
})
