import { describe, expect, it } from "vitest"
import { findSameScale, originDescription, scaleOrigin } from "./class-scale"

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

describe("escala igual a una plantilla guardada", () => {
  const scale = { minGrade: 1, maxGrade: 5, passingGrade: 3, decimalPlaces: 1, performanceLevels: [{ name: "Bajo", minScore: 1, maxScore: 2.9 }, { name: "Alto", minScore: 3, maxScore: 5 }] }
  const template = { ...scale, name: "Colegio", performanceLevels: [...scale.performanceLevels].reverse() }
  it("la encuentra aunque los niveles vengan en otro orden", () => {
    expect(findSameScale(scale, [template])?.name).toBe("Colegio")
  })
  it("no la confunde si cambia un rango o no hay niveles", () => {
    expect(findSameScale({ ...scale, passingGrade: 3.5 }, [template])).toBeUndefined()
    expect(findSameScale({ ...scale, performanceLevels: [] }, [{ ...template, performanceLevels: [] }])).toBeUndefined()
  })
})
