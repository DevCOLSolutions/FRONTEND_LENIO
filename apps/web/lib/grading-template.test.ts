import { describe, expect, it } from "vitest"
import { emptyTemplateForm, fromTemplate, hasFixedRange, isLevelsOnly, scaleKindOf, toRequest, validateTemplateForm, type TemplateForm } from "./grading-template"

const lv = (key: string, name: string, min: string, max: string) => ({ key, name, shortCode: "", min, max, colorHex: "#000000" })
const base = (): TemplateForm => ({
  ...emptyTemplateForm(),
  name: "Mi escala",
  min: "1",
  max: "5",
  passing: "3",
  decimals: "1",
  levels: [lv("a", "Bajo", "1,0", "2,9"), lv("b", "Básico", "3,0", "3,9"), lv("c", "Alto", "4,0", "5,0")],
})

describe("grading-template", () => {
  it("acepta un formulario completo", () => {
    expect(validateTemplateForm(base()).ok).toBe(true)
  })
  it("pide lo que falta en un formulario vacío", () => {
    const { ok, errors } = validateTemplateForm(emptyTemplateForm())
    expect(ok).toBe(false)
    expect(errors.name && errors.min && errors.max && errors.passing && errors.decimals).toBeTruthy()
  })
  it("rechaza nota para aprobar fuera de la escala", () => {
    const form = { ...base(), passing: "6" }
    expect(validateTemplateForm(form).errors.passing).toBeTruthy()
  })
  it("detecta huecos y cruces entre niveles", () => {
    const hueco = { ...base(), levels: [lv("a", "Bajo", "1,0", "2,5"), lv("b", "Alto", "3,0", "5,0")] }
    expect(validateTemplateForm(hueco).errors.levels).toMatch(/huecos/)
    const cruce = { ...base(), levels: [lv("a", "Bajo", "1,0", "3,0"), lv("b", "Alto", "3,0", "5,0")] }
    expect(validateTemplateForm(cruce).errors.levels).toMatch(/cruzan/)
  })
  it("exige que los niveles cubran toda la escala", () => {
    const form = { ...base(), levels: [lv("a", "Bajo", "1,0", "2,9"), lv("b", "Alto", "3,0", "4,5")] }
    expect(validateTemplateForm(form).errors.levels).toMatch(/terminar/)
  })
  it("sin niveles es válido", () => {
    expect(validateTemplateForm({ ...base(), levels: [] }).ok).toBe(true)
  })
  it("detecta nombres de nivel repetidos", () => {
    const form = { ...base(), levels: [lv("a", "Bajo", "1,0", "2,9"), lv("b", "bajo", "3,0", "5,0")] }
    expect(validateTemplateForm(form).errors.level.b).toBeTruthy()
  })
  it("arma el cuerpo con isPassing calculado", () => {
    const body = toRequest(base())
    expect(body.performanceLevels.map((l) => l.isPassing)).toEqual([false, true, true])
    expect(body.passingGrade).toBe(3)
    expect(body.decimalPlaces).toBe(1)
  })
  it("interpreta el tipo de escala", () => {
    expect(scaleKindOf("Qualitative")).toBe("Qualitative")
    expect(scaleKindOf(2)).toBe("Percentage")
    expect(scaleKindOf(undefined)).toBe("Numeric")
  })
  it("pasa de plantilla a formulario con coma decimal", () => {
    const form = fromTemplate({ id: "t", name: "MEN", minGrade: 1, maxGrade: 5, passingGrade: 3, decimalPlaces: 1, isDefault: true, scaleType: 1, performanceLevels: [{ name: "Bajo", minScore: 1, maxScore: 2.9, isPassing: false, colorHex: "#ef4444" }] })
    expect(form.min).toBe("1,0")
    expect(form.levels[0]!.max).toBe("2,9")
    expect(form.isDefault).toBe(true)
  })
})

import { deleteUsageMessage, usageLabel } from "./grading-template"
describe("uso por clases", () => {
  it("resume cuántas clases la usan", () => {
    expect(usageLabel(0)).toBe("Sin clases todavía")
    expect(usageLabel(1)).toBe("1 clase")
    expect(usageLabel(3)).toBe("3 clases")
  })
  it("avisa al eliminar", () => {
    expect(deleteUsageMessage(undefined)).toMatch(/no cambian/)
    expect(deleteUsageMessage(1)).toBe("Una clase la usa y seguirá igual.")
    expect(deleteUsageMessage(4)).toBe("4 clases la usan y seguirán igual.")
  })

  describe("escalas sin rango fijo", () => {
    const soloNiveles = (): TemplateForm => ({
      ...emptyTemplateForm(),
      name: "Desempeños",
      levels: [lv("a", "Bajo", "", ""), lv("b", "Básico", "", ""), lv("c", "Alto", "", "")],
    })
    it("reconoce si una escala trae rango", () => {
      expect(hasFixedRange({ minGrade: 1, maxGrade: 5 })).toBe(true)
      expect(hasFixedRange({ minGrade: null, maxGrade: null })).toBe(false)
      expect(hasFixedRange({})).toBe(false)
    })
    it("convierte una escala sin rango en un formulario sin números", () => {
      const form = fromTemplate({
        id: "1",
        name: "Nacional",
        minGrade: null,
        maxGrade: null,
        passingGrade: null,
        decimalPlaces: null,
        performanceLevels: [{ name: "Bajo", colorHex: "#EF4444", isPassing: false, minScore: null, maxScore: null }],
      })
      expect([form.min, form.max, form.passing, form.decimals]).toEqual(["", "", "", ""])
      expect(form.levels[0]!.min).toBe("")
      expect(isLevelsOnly(form)).toBe(true)
    })
    it("acepta solo niveles y no pide el rango", () => {
      expect(validateTemplateForm(soloNiveles()).ok).toBe(true)
    })
    it("un formulario vacío sigue pidiendo el rango", () => {
      expect(isLevelsOnly(emptyTemplateForm())).toBe(false)
    })
    it("pide al menos dos niveles y nombres distintos", () => {
      expect(validateTemplateForm({ ...soloNiveles(), levels: [lv("a", "Bajo", "", "")] }).errors.levels).toBeTruthy()
      const repetidos = { ...soloNiveles(), levels: [lv("a", "Bajo", "", ""), lv("b", "bajo", "", "")] }
      expect(validateTemplateForm(repetidos).errors.level.b).toMatch(/Ya hay/)
    })
    it("si el rango está a medias, sigue validando como escala completa", () => {
      const aMedias = { ...soloNiveles(), min: "1" }
      expect(validateTemplateForm(aMedias).ok).toBe(false)
    })
    it("manda null en el rango y orden en los niveles", () => {
      const body = toRequest(soloNiveles())
      expect(body.minGrade).toBeNull()
      expect(body.decimalPlaces).toBeNull()
      expect(body.performanceLevels.map((l) => [l.name, l.minScore, l.isPassing])).toEqual([
        ["Bajo", null, false],
        ["Básico", null, true],
        ["Alto", null, true],
      ])
    })
  })
})
