import { describe, expect, it } from "vitest"
import type { TemplateVariable } from "@/types/builderTemplate/template-variable"
import { resolveFillVariables } from "./fill-variables"

const variable = (key: string, fuente: TemplateVariable["fuente"]): TemplateVariable => ({ key, label: key, fuente })
const context = { teacher: "Ana", className: "", institution: "Colegio Demo", period: "Periodo 1", today: "15 ene 2026" }

describe("resolveFillVariables", () => {
    it("pone cada dato según de dónde sale", () => {
        const variables = [variable("quien", "docente"), variable("donde", "institucion"), variable("dia", "fecha"), variable("p", "periodo")]
        expect(resolveFillVariables(variables, context)).toEqual({ quien: "Ana", donde: "Colegio Demo", dia: "15 ene 2026", p: "Periodo 1" })
    })

    it("deja en blanco lo que no aplica y no toca lo que no conoce", () => {
        const variables = [variable("curso", "curso"), variable("alumno", "estudiante")]
        expect(resolveFillVariables(variables, context)).toEqual({ curso: "" })
        expect(resolveFillVariables(variables, { ...context, student: "" })).toEqual({ curso: "", alumno: "" })
    })
})
